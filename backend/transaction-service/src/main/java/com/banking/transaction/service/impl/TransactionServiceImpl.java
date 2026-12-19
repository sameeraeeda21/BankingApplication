package com.banking.transaction.service.impl;

import com.banking.transaction.dto.*;
import com.banking.transaction.entity.Transaction;
import com.banking.transaction.enums.TransactionType;
import com.banking.transaction.exceptions.ResourceNotFoundException;
import com.banking.transaction.feign.AccountFeignClient;
import com.banking.transaction.repository.TransactionRepository;
import com.banking.transaction.service.TransactionService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TransactionServiceImpl
        implements TransactionService {

    private final TransactionRepository repository;

    private final AccountFeignClient accountFeignClient;

    @Override
    public TransactionResponseDto createTransaction(
            TransactionRequestDto dto) {

        if(dto.getFromAccountId()!=null){
            accountFeignClient.getAccountById(
                    dto.getFromAccountId());
        }

        if(dto.getToAccountId()!=null){
            accountFeignClient.getAccountById(
                    dto.getToAccountId());
        }

        Transaction transaction =
                new Transaction();

        transaction.setAmount(dto.getAmount());

        transaction.setType(
                TransactionType.valueOf(
                        dto.getType().toUpperCase()));

        transaction.setTimestamp(
                LocalDateTime.now());

        transaction.setFromAccountId(
                dto.getFromAccountId());

        transaction.setToAccountId(
                dto.getToAccountId());

        transaction.setLocation(
                dto.getLocation());

        return map(
                repository.save(transaction));
    }

    @Override
    public TransactionResponseDto getTransactionById(
            Long id) {

        return map(
                repository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Transaction not found")));
    }

    @Override
    public Page<TransactionResponseDto> getByAccount(
            Long accountId,
            Pageable pageable) {

        return repository
                .findByFromAccountIdOrToAccountId(
                        accountId,
                        accountId,
                        pageable)
                .map(this::map);
    }

    @Override
    public List<TransactionResponseDto> getByDateRange(
            LocalDateTime start,
            LocalDateTime end) {

        return repository
                .findByTimestampBetween(start,end)
                .stream()
                .map(this::map)
                .toList();
    }

    @Override
    public List<TransactionResponseDto> getByType(
            String type) {

        return repository
                .findByType(
                        TransactionType.valueOf(
                                type.toUpperCase()))
                .stream()
                .map(this::map)
                .toList();
    }

    @Override
    public Page<TransactionResponseDto> getAllTransactions(
            Pageable pageable) {

        return repository.findAll(pageable)
                .map(this::map);
    }

    private TransactionResponseDto map(
            Transaction t){

        return new TransactionResponseDto(
                t.getId(),
                t.getAmount(),
                t.getType().name(),
                t.getTimestamp(),
                t.getFromAccountId(),
                t.getToAccountId(),
                t.getLocation()
        );
    }
}