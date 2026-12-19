package com.banking.branch.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class BranchRequestDto {

    private String branchName;

    private String branchCode;

    private String address;
}