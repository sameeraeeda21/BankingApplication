package com.banking.account.service;
import com.banking.account.dto.*;
import com.banking.account.entity.Account;
import com.banking.account.feign.BranchFeignClient;
import com.banking.account.feign.CustomerFeignClient;
import com.banking.account.kafka.AccountProducer;
import com.banking.account.repository.AccountRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
@ExtendWith(MockitoExtension.class)
class AccountServiceImplTest {

    @InjectMocks
    private AccountServiceImpl service;

    @Mock
    private AccountRepository repository;

    @Mock
    private CustomerFeignClient customerFeignClient;

    @Mock
    private BranchFeignClient branchFeignClient;

    @Mock
    private AccountProducer accountProducer;

    @Test
    void getBalance_ShouldReturnBalance() {

        Account account = new Account();
        account.setActive(true);

        account.setId(1L);
        account.setBalance(10000);

        when(repository.findById(1L))
                .thenReturn(Optional.of(account));

        double result =
                service.getBalance(1L);

        assertEquals(10000, result);
    }

    @Test
    void deposit_ShouldIncreaseBalance() {

        Account account = new Account();
        account.setActive(true);

        account.setId(1L);
        account.setBalance(5000);

        when(repository.findById(1L))
                .thenReturn(Optional.of(account));

        String result =
                service.depositAmount(
                        1L,
                        1000);

        assertEquals(
                "Deposited Successfully",
                result);

        assertEquals(
                6000,
                account.getBalance());

        verify(repository)
                .save(account);
    }
    @Test
    void withdraw_ShouldDecreaseBalance() {

        Account account = new Account();
        account.setActive(true);

        account.setId(1L);
        account.setBalance(5000);

        when(repository.findById(1L))
                .thenReturn(Optional.of(account));

        String result =
                service.withdrawAmount(
                        1L,
                        1000);

        assertEquals(
                "Withdraw Successful",
                result);

        assertEquals(
                4000,
                account.getBalance());

        verify(repository)
                .save(account);
    }
    @Test
    void withdraw_ShouldThrowException() {

        Account account = new Account();
        account.setActive(true);

        account.setBalance(1000);

        when(repository.findById(1L))
                .thenReturn(Optional.of(account));

        IllegalArgumentException ex =
                assertThrows(
                        IllegalArgumentException.class,
                        () -> service.withdrawAmount(
                                1L,
                                5000)
                );

        assertEquals(
                "Insufficient Balance",
                ex.getMessage());
    }
    @Test
    void createAccountFallback_ShouldReturnServiceDownResponse() {

        AccountRequestDto dto =
                new AccountRequestDto();

        dto.setCustomerId(1L);
        dto.setBranchId(1L);

        AccountResponseDto response =
                service.createAccountFallback(
                        dto,
                        new RuntimeException()
                );

        assertEquals(
                "SERVICE_DOWN",
                response.getAccountNo());

        assertFalse(
                response.isActive());
    }
}