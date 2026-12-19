package com.banking.customer.service.impl;

import com.banking.customer.dto.CustomerRequestDto;
import com.banking.customer.dto.CustomerResponseDto;
import com.banking.customer.entity.Customer;
import com.banking.customer.exception.ResourceNotFoundException;
import com.banking.customer.mapper.CustomerMapper;
import com.banking.customer.repository.CustomerRepository;
import com.banking.customer.service.CustomerService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CustomerServiceImpl
        implements CustomerService {

    private final CustomerRepository repository;
    private final CustomerMapper mapper;

    @Override
    public CustomerResponseDto createCustomer(
            CustomerRequestDto dto) {

        if(repository.findByEmail(dto.getEmail()).isPresent()) {
            throw new RuntimeException(
                    "Email already exists");
        }

        Customer customer = mapper.toEntity(dto);

        customer.setActive(true);

        return mapper.toDto(
                repository.save(customer)
        );
    }

    @Override
    public CustomerResponseDto getCustomerById(Long id) {

        Customer customer =
                repository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Customer not found"));

        return mapper.toDto(customer);
    }

    @Override
    public CustomerResponseDto updateCustomer(
            Long id,
            CustomerRequestDto dto) {

        Customer customer =
                repository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Customer not found"));

        customer.setName(dto.getName());
        customer.setEmail(dto.getEmail());
        customer.setPhone(dto.getPhone());
        customer.setAddress(dto.getAddress());

        return mapper.toDto(
                repository.save(customer)
        );
    }

    @Override
    public void deactivateCustomer(Long id) {

        Customer customer =
                repository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Customer not found"));

        customer.setActive(false);

        repository.save(customer);
    }

    @Override
    public void activateCustomer(Long id) {

        Customer customer =
                repository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Customer not found"));

        customer.setActive(true);

        repository.save(customer);
    }

    @Override
    public Page<CustomerResponseDto> getAllCustomers(
            Pageable pageable) {

        return repository.findAll(pageable)
                .map(mapper::toDto);
    }

    @Override
    public CustomerResponseDto searchByEmail(
            String email) {

        return mapper.toDto(
                repository.findByEmail(email)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Customer not found"))
        );
    }

    @Override
    public CustomerResponseDto searchByPhone(
            String phone) {

        return mapper.toDto(
                repository.findByPhone(phone)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Customer not found"))
        );
    }

    @Override
    public CustomerResponseDto getCustomerByUserId(Long userId) {

        return mapper.toDto(
                repository.findByUserId(userId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "No customer is linked to this login"))
        );
    }
}
