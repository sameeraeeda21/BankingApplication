package com.banking.transaction.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AccountDto {

    private Long id;

    private String accountNo;

    private double balance;

    private boolean active;

    private Long customerId;

    private Long branchId;
}