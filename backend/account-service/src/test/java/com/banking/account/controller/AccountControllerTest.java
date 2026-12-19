package com.banking.account.controller;

import com.banking.account.dto.AccountResponseDto;
import com.banking.account.service.AccountService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;

import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(AccountController.class)
class AccountControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private AccountService service;

    @Test
    void getAccountById_ShouldReturnAccount()
            throws Exception {

        AccountResponseDto dto =
                new AccountResponseDto(
                        1L,
                        "ACC1001",
                        10000,
                        true,
                        1L,
                        1L
                );

        when(service.getAccountById(1L))
                .thenReturn(dto);

        mockMvc.perform(
                        get("/accounts/1")
                )
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id")
                        .value(1))
                .andExpect(jsonPath("$.accountNo")
                        .value("ACC1001"));
    }
    @Test
    void getBalance_ShouldReturnBalance()
            throws Exception {

        when(service.getBalance(1L))
                .thenReturn(10000.0);

        mockMvc.perform(
                        get("/accounts/1/balance"))
                .andExpect(status().isOk());
    }
    @Test
    void deposit_ShouldReturn200()
            throws Exception {

        when(service.depositAmount(
                1L,
                500.0))
                .thenReturn(
                        "Deposited Successfully");

        mockMvc.perform(
                        post("/accounts/1/deposit")
                                .param("amount", "500"))
                .andExpect(status().isOk());
    }
}