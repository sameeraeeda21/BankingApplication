package com.banking.transaction.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class TransactionRequestDto {

    private double amount;

    private String type;

    private Long fromAccountId;

    private Long toAccountId;

    private String location;
}