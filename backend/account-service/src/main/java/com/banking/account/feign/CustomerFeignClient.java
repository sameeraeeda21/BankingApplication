package com.banking.account.feign;

import com.banking.account.dto.CustomerDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "CUSTOMER-SERVICE")
public interface CustomerFeignClient {

    @GetMapping("/customers/{id}")
    CustomerDto getCustomerById(@PathVariable Long id);
}