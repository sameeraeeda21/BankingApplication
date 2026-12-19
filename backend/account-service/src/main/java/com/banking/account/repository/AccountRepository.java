package com.banking.account.repository;

import com.banking.account.entity.Account;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AccountRepository
        extends JpaRepository<Account, Long> {

    boolean existsByAccountNo(String accountNo);


    java.util.List<Account> findByCustomerIdAndActiveTrue(Long customerId);
}
