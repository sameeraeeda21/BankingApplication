package com.banking.transfer.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class TransferRequest {

    private Long fromAccountId;

    private Long toAccountId;

    private double amount;
}