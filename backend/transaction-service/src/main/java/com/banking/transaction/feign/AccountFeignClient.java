package com.banking.transaction.feign;

import com.banking.transaction.dto.AccountDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

@FeignClient(name = "ACCOUNT-SERVICE")
public interface AccountFeignClient {

    @GetMapping("/accounts/{id}")
    AccountDto getAccountById(
            @PathVariable Long id
    );
}