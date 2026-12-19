package com.banking.transfer.controller;

import com.banking.transfer.dto.TransferRequest;
import com.banking.transfer.service.TransferSagaService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/transfers")
@RequiredArgsConstructor
public class TransferController {

    private final TransferSagaService service;

    @PostMapping
    public org.springframework.http.ResponseEntity<?> transfer(
            @RequestBody TransferRequest request,
            @org.springframework.web.bind.annotation.RequestHeader(value = "X-Allowed-Accounts", required = false) String allowed) {

        String problem = null;
        if (request.getFromAccountId() == null || request.getToAccountId() == null) {
            problem = "Both account IDs are required";
        } else if (request.getFromAccountId().equals(request.getToAccountId())) {
            problem = "Cannot transfer to the same account";
        } else if (request.getAmount() <= 0) {
            problem = "Amount must be greater than 0";
        }
        if (problem == null && allowed != null && !allowed.contains("," + request.getFromAccountId() + ",")) {
            problem = "You can only transfer from your own account";
        }

        if (problem != null) {
            return org.springframework.http.ResponseEntity.badRequest()
                    .body(java.util.Map.of("error", problem));
        }

        String status = service.awaitOutcome(service.begin(request));
        if ("FAILED".equals(status) || "COMPENSATED".equals(status)) {
            return org.springframework.http.ResponseEntity.badRequest().body(java.util.Map.of("error",
                    "Transfer failed: not enough balance, or an account is missing or deactivated"));
        }

        return org.springframework.http.ResponseEntity.ok(
                "COMPLETED".equals(status) ? "Transfer completed" : "Transfer is still processing. Check the history shortly."
        );
    }
}