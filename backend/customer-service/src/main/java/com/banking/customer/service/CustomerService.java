package com.banking.customer.service;

import com.banking.customer.dto.CustomerRequestDto;
import com.banking.customer.dto.CustomerResponseDto;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface CustomerService {

    CustomerResponseDto createCustomer(CustomerRequestDto dto);

    CustomerResponseDto getCustomerById(Long id);

    CustomerResponseDto updateCustomer(Long id,
                                       CustomerRequestDto dto);

    void activateCustomer(Long id);

    void deactivateCustomer(Long id);

    Page<CustomerResponseDto> getAllCustomers(Pageable pageable);

    CustomerResponseDto searchByEmail(String email);

    CustomerResponseDto searchByPhone(String phone);

    CustomerResponseDto getCustomerByUserId(Long userId);
}
