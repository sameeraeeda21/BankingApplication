package com.banking.customer.mapper;

import com.banking.customer.dto.CustomerRequestDto;
import com.banking.customer.dto.CustomerResponseDto;
import com.banking.customer.entity.Customer;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface CustomerMapper {

    Customer toEntity(CustomerRequestDto dto);

    CustomerResponseDto toDto(Customer customer);
}