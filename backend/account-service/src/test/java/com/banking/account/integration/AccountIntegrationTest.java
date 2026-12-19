package com.banking.account.integration;

import com.banking.account.dto.BranchDto;
import com.banking.account.dto.CustomerDto;
import com.banking.account.feign.BranchFeignClient;
import com.banking.account.feign.CustomerFeignClient;
import com.banking.account.kafka.AccountProducer;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class AccountIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private AccountProducer accountProducer;

    @MockitoBean
    private CustomerFeignClient customerFeignClient;

    @MockitoBean
    private BranchFeignClient branchFeignClient;

    @Test
    void getAccountById_ShouldReturn200()
            throws Exception {

        mockMvc.perform(
                        get("/accounts/1"))
                .andExpect(status().isOk());
    }

    @Test
    void getBalance_ShouldReturn200()
            throws Exception {

        mockMvc.perform(
                        get("/accounts/1/balance"))
                .andExpect(status().isOk());
    }

    @Test
    void deposit_ShouldReturn200()
            throws Exception {

        mockMvc.perform(
                        post("/accounts/1/deposit")
                                .param("amount", "500"))
                .andExpect(status().isOk());
    }

    @Test
    void activateAccount_ShouldReturn200()
            throws Exception {

        CustomerDto customer = new CustomerDto();
        customer.setActive(true);

        BranchDto branch = new BranchDto();
        branch.setActive(true);

        when(customerFeignClient.getCustomerById(anyLong()))
                .thenReturn(customer);

        when(branchFeignClient.getBranchById(anyLong()))
                .thenReturn(branch);

        mockMvc.perform(
                        patch("/accounts/1/activate"))
                .andExpect(status().isOk());
    }
}