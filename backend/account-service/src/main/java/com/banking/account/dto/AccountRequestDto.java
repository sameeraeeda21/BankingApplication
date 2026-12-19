package com.banking.account.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AccountRequestDto {

    private String accountNo;
    private double balance;
    private Long customerId;
    private Long branchId;
}