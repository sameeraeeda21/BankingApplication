package com.banking.account.repository;

import com.banking.account.entity.Account;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

@DataJpaTest
class AccountRepositoryTest {

    @Autowired
    private AccountRepository repository;

    @Test
    void save_ShouldPersistAccount() {

        Account account = new Account();

        account.setAccountNo("ACC1001");
        account.setBalance(10000);
        account.setCustomerId(1L);
        account.setBranchId(1L);
        account.setActive(true);

        Account saved =
                repository.save(account);

        assertNotNull(saved.getId());
    }

    @Test
    void findById_ShouldReturnAccount() {

        Account account = new Account();

        account.setAccountNo("ACC1002");
        account.setBalance(5000);
        account.setCustomerId(1L);
        account.setBranchId(1L);
        account.setActive(true);

        Account saved =
                repository.save(account);

        Optional<Account> result =
                repository.findById(
                        saved.getId());

        assertTrue(result.isPresent());

        assertEquals(
                "ACC1002",
                result.get().getAccountNo());
    }
}