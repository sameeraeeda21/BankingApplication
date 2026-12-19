package com.banking.account.controller;

import com.banking.account.dto.*;
import com.banking.account.service.AccountService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/accounts")
@RequiredArgsConstructor
public class AccountController {

    private final AccountService service;

    @PostMapping
    public ResponseEntity<?>
    create(@RequestBody AccountRequestDto dto){

        AccountResponseDto created = service.createAccount(dto);

        // the service returns a placeholder when the account could not be created
        if (created.getId() != null && created.getId() < 0) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(java.util.Map.of("error",
                    "Account not created. Check that the customer and branch exist and are active."));
        }

        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @GetMapping("/{id}")
    public ResponseEntity<AccountResponseDto>
    getById(@PathVariable Long id){
        return ResponseEntity.ok(
                service.getAccountById(id));
    }

    @GetMapping
    public ResponseEntity<Page<AccountResponseDto>>
    getAll(Pageable pageable){
        return ResponseEntity.ok(
                service.getAllAccounts(pageable));
    }

    @PutMapping("/{id}")
    public ResponseEntity<AccountResponseDto>
    update(@PathVariable Long id,
           @RequestBody AccountRequestDto dto){
        return ResponseEntity.ok(
                service.updateAccount(id,dto));
    }

    @PatchMapping("/{id}/activate")
    public ResponseEntity<AccountResponseDto>
    activate(@PathVariable Long id){
        return ResponseEntity.ok(
                service.activateAccount(id));
    }

    @PatchMapping("/{id}/deactivate")
    public ResponseEntity<AccountResponseDto>
    deactivate(@PathVariable Long id){
        return ResponseEntity.ok(
                service.deactivateAccount(id));
    }

    @PostMapping("/{id}/deposit")
    public String deposit(
            @PathVariable Long id,
            @RequestParam double amount){

        return service.depositAmount(id,amount);
    }

    @PostMapping("/{id}/withdraw")
    public String withdraw(
            @PathVariable Long id,
            @RequestParam double amount){

        return service.withdrawAmount(id,amount);
    }

    @PostMapping("/transfer")
    public String transfer(
            @RequestParam Long fromId,
            @RequestParam Long toId,
            @RequestParam double amount){

        return service.transferAmount(
                fromId,toId,amount);
    }

    @GetMapping("/{id}/balance")
    public double balance(
            @PathVariable Long id){

        return service.getBalance(id);
    }

    @GetMapping({"/by-customer/{customerId}", "/bycustomer/{customerId}"})
    public ResponseEntity<java.util.List<AccountResponseDto>>
    getAccountsByCustomer(@PathVariable Long customerId) {

        return ResponseEntity.ok(
                service.getAccountsByCustomer(customerId));
    }
}
