package com.banking.transfer.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TransferEvent {

    private Long sagaId;

    private Long fromAccountId;

    private Long toAccountId;

    private double amount;

    private String status;
}