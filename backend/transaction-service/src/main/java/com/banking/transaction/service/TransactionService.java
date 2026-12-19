package com.banking.transaction.service;

import com.banking.transaction.dto.*;

import org.springframework.data.domain.*;

import java.time.LocalDateTime;
import java.util.List;

public interface TransactionService {

    TransactionResponseDto createTransaction(
            TransactionRequestDto dto
    );

    TransactionResponseDto getTransactionById(
            Long id
    );

    Page<TransactionResponseDto> getByAccount(
            Long accountId,
            Pageable pageable
    );

    List<TransactionResponseDto> getByDateRange(
            LocalDateTime start,
            LocalDateTime end
    );

    List<TransactionResponseDto> getByType(
            String type
    );

    Page<TransactionResponseDto> getAllTransactions(
            Pageable pageable
    );
}