package com.banking.account.dto;

import lombok.Data;

@Data
public class BranchDto {

    private Long id;
    private String branchName;
    private String location;
    private boolean active;
}