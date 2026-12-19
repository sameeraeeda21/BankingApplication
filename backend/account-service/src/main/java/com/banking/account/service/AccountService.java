package com.banking.account.service;

import com.banking.account.dto.AccountRequestDto;
import com.banking.account.dto.AccountResponseDto;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface AccountService {

    AccountResponseDto createAccount(AccountRequestDto dto);

    AccountResponseDto getAccountById(Long id);

    Page<AccountResponseDto> getAllAccounts(Pageable pageable);

    AccountResponseDto updateAccount(Long id,
                                     AccountRequestDto dto);

    AccountResponseDto activateAccount(Long id);

    AccountResponseDto deactivateAccount(Long id);

    String depositAmount(Long id,double amount);

    String withdrawAmount(Long id,double amount);

    String transferAmount(Long fromId,
                          Long toId,
                          double amount);

    double getBalance(Long id);

    java.util.List<AccountResponseDto> getAccountsByCustomer(Long customerId);
}
