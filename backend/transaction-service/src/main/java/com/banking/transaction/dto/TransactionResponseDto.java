package com.banking.transaction.dto;

import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class TransactionResponseDto {

    private Long id;

    private double amount;

    private String type;

    private LocalDateTime timestamp;

    private Long fromAccountId;

    private Long toAccountId;

    private String location;
}