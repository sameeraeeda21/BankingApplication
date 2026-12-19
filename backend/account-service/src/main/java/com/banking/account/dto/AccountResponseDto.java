package com.banking.account.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AccountResponseDto {

    private Long id;
    private String accountNo;
    private double balance;
    private boolean active;

    private Long customerId;
    private Long branchId;
}