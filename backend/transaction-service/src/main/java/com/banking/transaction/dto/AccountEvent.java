package com.banking.transaction.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AccountEvent {

    private String eventType;

    private Long accountId;

    private Long fromAccountId;

    private Long toAccountId;

    private double amount;
}