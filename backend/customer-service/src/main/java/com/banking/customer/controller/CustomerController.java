package com.banking.customer.controller;

import com.banking.customer.dto.CustomerRequestDto;
import com.banking.customer.dto.CustomerResponseDto;
import com.banking.customer.service.CustomerService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/customers")
@RequiredArgsConstructor
public class CustomerController {

    private final CustomerService service;

    @PostMapping
    public ResponseEntity<CustomerResponseDto>
    createCustomer(
            @RequestBody CustomerRequestDto dto) {

        return new ResponseEntity<>(
                service.createCustomer(dto),
                HttpStatus.CREATED);
    }

    @GetMapping("/{id}")
    public ResponseEntity<CustomerResponseDto>
    getCustomer(@PathVariable Long id) {

        return ResponseEntity.ok(
                service.getCustomerById(id));
    }

    @GetMapping
    public ResponseEntity<Page<CustomerResponseDto>>
    getAllCustomers(Pageable pageable) {

        return ResponseEntity.ok(
                service.getAllCustomers(pageable));
    }

    @PutMapping("/{id}")
    public ResponseEntity<CustomerResponseDto>
    updateCustomer(
            @PathVariable Long id,
            @RequestBody CustomerRequestDto dto) {

        return ResponseEntity.ok(
                service.updateCustomer(id, dto));
    }

    @PatchMapping("/{id}/activate")
    public ResponseEntity<String> activate(
            @PathVariable Long id) {

        service.activateCustomer(id);

        return ResponseEntity.ok("Activated");
    }

    @PatchMapping("/{id}/deactivate")
    public ResponseEntity<String> deactivate(
            @PathVariable Long id) {

        service.deactivateCustomer(id);

        return ResponseEntity.ok("Deactivated");
    }

    @GetMapping("/search/email")
    public ResponseEntity<CustomerResponseDto>
    searchByEmail(@RequestParam String email) {

        return ResponseEntity.ok(
                service.searchByEmail(email));
    }

    @GetMapping("/search/phone")
    public ResponseEntity<CustomerResponseDto>
    searchByPhone(@RequestParam String phone) {

        return ResponseEntity.ok(
                service.searchByPhone(phone));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<CustomerResponseDto>
    getByUserId(@PathVariable Long userId) {

        return ResponseEntity.ok(
                service.getCustomerByUserId(userId));
    }
}
