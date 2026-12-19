package com.banking.gateway.security;

import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

import org.springframework.cloud.gateway.filter.GatewayFilter;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.factory.AbstractGatewayFilterFactory;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;
import org.springframework.web.server.ServerWebExchange;

import io.jsonwebtoken.Claims;
import reactor.core.publisher.Mono;

/**
 * Checks the login token and what the caller may do. Administrators can use
 * every route; customers can only reach their own profile and accounts.
 */
@Component
public class AuthenticationFilter
        extends AbstractGatewayFilterFactory<Object> {

    private static final Pattern ACCOUNT_READ = Pattern.compile("/accounts/(\\d+)(/balance)?");
    private static final Pattern ACCOUNT_MONEY = Pattern.compile("/accounts/(\\d+)/(deposit|withdraw)");
    private static final Pattern HISTORY = Pattern.compile("/transactions/account/(\\d+)");
    private static final Pattern OWN_LIST = Pattern.compile("/accounts/(?:by-customer|bycustomer)/(\\d+)");

    private final JWTUtil jwtUtil;
    private final WebClient.Builder web;

    public AuthenticationFilter(JWTUtil jwtUtil, WebClient.Builder loadBalancedWebClient) {
        this.jwtUtil = jwtUtil;
        this.web = loadBalancedWebClient;
    }

    @Override
    public GatewayFilter apply(Object config) {

        return (exchange, chain) -> {
            String path = exchange.getRequest().getURI().getPath();
            boolean open = path.startsWith("/auth/");
            Claims claims = readToken(exchange);
            String role = claims == null ? null : claims.get("role", String.class);
            Number userId = claims == null ? null : claims.get("userId", Number.class);

            // never trust identity headers sent by the caller
            ServerHttpRequest request = exchange.getRequest().mutate().headers(h -> {
                h.remove("X-User-Role");
                h.remove("X-Allowed-Accounts");
                if (role != null) {
                    h.set("X-User-Role", role);
                }
            }).build();
            ServerWebExchange trusted = exchange.mutate().request(request).build();

            if (open) {
                return chain.filter(trusted);
            }
            if (role == null || userId == null) {
                return reply(exchange, HttpStatus.UNAUTHORIZED, "Please log in again");
            }
            if ("ADMIN".equals(role)) {
                return chain.filter(trusted);
            }
            return customerRequest(trusted, chain, userId.longValue());
        };
    }

    private Mono<Void> customerRequest(ServerWebExchange exchange, GatewayFilterChain chain, long userId) {
        HttpMethod method = exchange.getRequest().getMethod();
        String path = exchange.getRequest().getURI().getPath();

        if (HttpMethod.GET.equals(method) && path.equals("/customers/user/" + userId)) {
            return chain.filter(exchange);
        }

        return web.build().get()
                .uri("http://CUSTOMER-SERVICE/customers/user/{id}", userId)
                .retrieve()
                .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {})
                .flatMap(customer -> {
                    if (!Boolean.TRUE.equals(customer.get("active"))) {
                        return reply(exchange, HttpStatus.BAD_REQUEST, "Your customer profile is deactivated");
                    }
                    long customerId = ((Number) customer.get("id")).longValue();
                    return web.build().get()
                            .uri("http://ACCOUNT-SERVICE/accounts/by-customer/{id}", customerId)
                            .retrieve()
                            .bodyToMono(new ParameterizedTypeReference<List<Map<String, Object>>>() {})
                            .flatMap(accounts -> decide(exchange, chain, customerId, accounts.stream()
                                    .map(a -> String.valueOf(((Number) a.get("id")).longValue()))
                                    .collect(Collectors.toList())));
                })
                .onErrorResume(WebClientResponseException.NotFound.class,
                        e -> reply(exchange, HttpStatus.FORBIDDEN, "Not allowed"));
    }

    private Mono<Void> decide(ServerWebExchange exchange, GatewayFilterChain chain,
                              long customerId, List<String> own) {
        HttpMethod method = exchange.getRequest().getMethod();
        String path = exchange.getRequest().getURI().getPath();
        boolean get = HttpMethod.GET.equals(method);
        boolean post = HttpMethod.POST.equals(method);

        if (get) {
            Matcher list = OWN_LIST.matcher(path);
            if (list.matches() && list.group(1).equals(String.valueOf(customerId))) {
                return chain.filter(exchange);
            }
            if (owns(ACCOUNT_READ, path, own) || owns(HISTORY, path, own)) {
                return chain.filter(exchange);
            }
        }
        if (post && owns(ACCOUNT_MONEY, path, own)) {
            return chain.filter(exchange);
        }
        if (post && path.equals("/transfers")) {
            // transfer-service rejects a source account that is not in this list
            ServerHttpRequest request = exchange.getRequest().mutate()
                    .header("X-Allowed-Accounts", "," + String.join(",", own) + ",")
                    .build();
            return chain.filter(exchange.mutate().request(request).build());
        }
        return reply(exchange, HttpStatus.FORBIDDEN, "Not allowed");
    }

    private static boolean owns(Pattern pattern, String path, List<String> own) {
        Matcher m = pattern.matcher(path);
        return m.matches() && own.contains(m.group(1));
    }

    private Claims readToken(ServerWebExchange exchange) {
        String header = exchange.getRequest().getHeaders().getFirst("Authorization");
        if (header == null) {
            return null;
        }
        try {
            return jwtUtil.validateToken(header.replace("Bearer ", ""));
        } catch (Exception e) {
            return null;
        }
    }

    private static Mono<Void> reply(ServerWebExchange exchange, HttpStatus status, String message) {
        var response = exchange.getResponse();
        response.setStatusCode(status);
        response.getHeaders().setContentType(MediaType.APPLICATION_JSON);
        byte[] body = ("{\"error\":\"" + message + "\"}").getBytes();
        return response.writeWith(Mono.just(response.bufferFactory().wrap(body)));
    }
}
