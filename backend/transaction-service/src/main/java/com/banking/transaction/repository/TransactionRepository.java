package com.banking.transaction.repository;

import com.banking.transaction.entity.Transaction;
import com.banking.transaction.enums.TransactionType;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface TransactionRepository
        extends JpaRepository<Transaction, Long> {

    Page<Transaction> findByFromAccountIdOrToAccountId(
            Long fromId,
            Long toId,
            Pageable pageable
    );

    List<Transaction> findByType(
            TransactionType type
    );

    List<Transaction> findByTimestampBetween(
            LocalDateTime start,
            LocalDateTime end
    );
}