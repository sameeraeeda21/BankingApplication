package com.banking.customer.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CustomerResponseDto {

    private Long id;

    private String name;

    private String email;

    private String phone;

    private boolean active;

    private String address;

    private Long userId;
}