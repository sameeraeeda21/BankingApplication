package com.banking.customer.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CustomerRequestDto {

    private String name;
    private String email;
    private String phone;
    private String address;

    private String username;
    private String password;

    private Long userId;
}