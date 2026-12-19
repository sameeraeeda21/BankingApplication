package com.banking.account.feign;

import com.banking.account.dto.BranchDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

@FeignClient(name = "BRANCH-SERVICE")
public interface BranchFeignClient {

    @GetMapping("/branches/{id}")
    BranchDto getBranchById(@PathVariable Long id);
}