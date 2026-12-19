package com.banking.branch.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class BranchResponseDto {

    private Long id;

    private String branchName;

    private String branchCode;

    private String address;

    private boolean active;
}