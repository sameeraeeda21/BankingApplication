package com.banking.auth.controller;

import com.banking.auth.entity.Users;
import org.springframework.security.core.AuthenticationException;
import com.banking.auth.dto.AuthRequest;
import com.banking.auth.dto.UserRequest;
import com.banking.auth.entity.RefreshToken;
import com.banking.auth.service.RefreshTokenService;
import com.banking.auth.service.UserService;
import com.banking.auth.util.JWTUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.*;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;
    private final AuthenticationManager authenticationManager;
    private final JWTUtil jwtUtil;
    private final RefreshTokenService refreshTokenService;
    private final com.banking.auth.repository.UserRepository userRepository;

    @PostMapping
    public ResponseEntity<?> createUser(
            @RequestBody UserRequest request,
            @RequestHeader(value = "X-User-Role", required = false) String callerRole) {

        // only the very first account can be created without an admin login
        if (userRepository.count() > 0 && !"ADMIN".equals(callerRole)) {
            return ResponseEntity.status(403)
                    .body(Map.of("message", "Only an administrator can create users"));
        }


        try {
            Users user = userService.createUser(
                    request.getUsername(),
                    request.getPassword(),
                    request.getRole());

            return ResponseEntity.ok(Map.of(
                    "id", user.getId(),
                    "username", user.getUsername(),
                    "role", user.getRole()));

        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", ex.getMessage(), "message", ex.getMessage()));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody AuthRequest request) {

        try {
            Users user = (Users) authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            request.getUsername(),
                            request.getPassword()
                    )
            ).getPrincipal();

            return ResponseEntity.ok(Map.of(
                    "token", jwtUtil.generateToken(user.getUsername(), user.getRole(), user.getId()),
                    "username", user.getUsername(),
                    "role", user.getRole(),
                    "userId", user.getId()));

        } catch (AuthenticationException ex) {
            // 400, not 401: the frontend reloads the page on 401 and would lose the message
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Invalid username or password"));
        }
    }

    @PostMapping("/refresh-token")
    public ResponseEntity<?> refreshToken(
            @RequestBody Map<String,String> request) {

        String token =
                request.get("refreshToken");

        RefreshToken refreshToken =
                refreshTokenService.verifyToken(token);

        String accessToken =
                userRepository.findByUsername(refreshToken.getUsername())
                        .map(u -> jwtUtil.generateToken(u.getUsername(), u.getRole(), u.getId()))
                        .orElseThrow();

        RefreshToken newToken =
                refreshTokenService
                        .createRefreshToken(
                                refreshToken.getUsername());

        return ResponseEntity.ok(
                Map.of(
                        "accessToken",
                        accessToken,
                        "refreshToken",
                        newToken.getToken()
                )
        );
    }
}