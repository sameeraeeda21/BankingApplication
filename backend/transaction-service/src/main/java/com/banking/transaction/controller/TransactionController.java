package com.banking.transaction.controller;
import com.banking.transaction.dto.TransactionRequestDto;
import com.banking.transaction.dto.TransactionResponseDto;
import com.banking.transaction.service.TransactionService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/transactions")
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionService transactionService;

    @PostMapping
    public ResponseEntity<TransactionResponseDto> createTransaction(
            @RequestBody TransactionRequestDto dto) {

        return new ResponseEntity<>(
                transactionService.createTransaction(dto),
                HttpStatus.CREATED
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<TransactionResponseDto> getTransactionById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                transactionService.getTransactionById(id)
        );
    }

    @GetMapping
    public ResponseEntity<Page<TransactionResponseDto>> getAllTransactions(
            Pageable pageable) {

        return ResponseEntity.ok(
                transactionService.getAllTransactions(pageable)
        );
    }

    @GetMapping("/account/{accountId}")
    public ResponseEntity<Page<TransactionResponseDto>> getByAccount(
            @PathVariable Long accountId,
            Pageable pageable) {

        return ResponseEntity.ok(
                transactionService.getByAccount(
                        accountId,
                        pageable
                )
        );
    }

    @GetMapping("/date-range")
    public ResponseEntity<List<TransactionResponseDto>> getByDateRange(
            @RequestParam LocalDate start,
            @RequestParam LocalDate end) {

        LocalDateTime startDateTime =
                start.atStartOfDay();

        LocalDateTime endDateTime =
                end.atTime(23, 59, 59);

        return ResponseEntity.ok(
                transactionService.getByDateRange(
                        startDateTime,
                        endDateTime
                )
        );
    }

    @GetMapping("/type")
    public ResponseEntity<List<TransactionResponseDto>> getByType(
            @RequestParam String type) {

        return ResponseEntity.ok(
                transactionService.getByType(type)
        );
    }
}