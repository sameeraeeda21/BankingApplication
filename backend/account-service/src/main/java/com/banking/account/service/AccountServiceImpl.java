package com.banking.account.service;
import com.banking.account.dto.*;
import com.banking.account.entity.Account;
import com.banking.account.exceptions.ResourceNotFoundException;
import com.banking.account.feign.BranchFeignClient;
import com.banking.account.feign.CustomerFeignClient;
import com.banking.account.repository.AccountRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import com.banking.account.dto.AccountEvent;
import com.banking.account.kafka.AccountProducer;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
@Service
@RequiredArgsConstructor
public class AccountServiceImpl implements AccountService {

    private final AccountRepository repository;
    private final CustomerFeignClient customerFeignClient;
    private final BranchFeignClient branchFeignClient;
    private final AccountProducer accountProducer;
    @CircuitBreaker(
            name = "customerService",
            fallbackMethod = "createAccountFallback"
    )

    @Override
    public AccountResponseDto createAccount(AccountRequestDto dto) {

        if (repository.existsByAccountNo(dto.getAccountNo())) {
            throw new IllegalArgumentException("Account number already exists");
        }

        CustomerDto customer =
                customerFeignClient.getCustomerById(
                        dto.getCustomerId());

        if (!customer.isActive()) {
            throw new IllegalArgumentException(
                    "Customer is inactive");
        }

        BranchDto branch =
                branchFeignClient.getBranchById(
                        dto.getBranchId());

        if (!branch.isActive()) {
            throw new IllegalArgumentException(
                    "Branch is inactive");
        }

        Account account = new Account();

        account.setAccountNo(dto.getAccountNo());
        account.setBalance(dto.getBalance());
        account.setCustomerId(dto.getCustomerId());
        account.setBranchId(dto.getBranchId());
        account.setActive(true);

        return map(repository.save(account));
    }
    public AccountResponseDto createAccountFallback(
            AccountRequestDto dto,
            Exception ex) {

        // a rejected request is not an outage: report the reason
        if (ex instanceof IllegalArgumentException rejected) {
            throw rejected;
        }


        System.out.println(
                "CIRCUIT BREAKER FALLBACK EXECUTED"
        );

        return new AccountResponseDto(
                -1L,
                "SERVICE_DOWN",
                0,
                false,
                dto.getCustomerId(),
                dto.getBranchId()
        );
    }
    @Override
    public AccountResponseDto getAccountById(Long id) {

        return map(
                repository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Account not found"))
        );
    }

    @Override
    public Page<AccountResponseDto> getAllAccounts(
            Pageable pageable) {

        return repository.findAll(pageable)
                .map(this::map);
    }

    @Override
    public AccountResponseDto updateAccount(
            Long id,
            AccountRequestDto dto) {

        CustomerDto customer =
                customerFeignClient.getCustomerById(
                        dto.getCustomerId());

        if (!customer.isActive()) {
            throw new IllegalArgumentException(
                    "Customer is inactive");
        }

        BranchDto branch =
                branchFeignClient.getBranchById(
                        dto.getBranchId());

        if (!branch.isActive()) {
            throw new IllegalArgumentException(
                    "Branch is inactive");
        }

        Account account =
                repository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Account not found"));

        account.setAccountNo(dto.getAccountNo());
        account.setBalance(dto.getBalance());
        account.setCustomerId(dto.getCustomerId());
        account.setBranchId(dto.getBranchId());

        return map(repository.save(account));
    }

    @Override
    public AccountResponseDto activateAccount(Long id) {

        Account account =
                repository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Account not found"));

        CustomerDto customer =
                customerFeignClient.getCustomerById(
                        account.getCustomerId());

        BranchDto branch =
                branchFeignClient.getBranchById(
                        account.getBranchId());

        if (!customer.isActive()) {
            throw new IllegalArgumentException(
                    "Customer is inactive");
        }

        if (!branch.isActive()) {
            throw new IllegalArgumentException(
                    "Branch is inactive");
        }

        account.setActive(true);

        return map(repository.save(account));
    }

    @Override
    public AccountResponseDto deactivateAccount(Long id) {

        Account account =
                repository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Account not found"));

        account.setActive(false);

        return map(repository.save(account));
    }

    @Override
    public String depositAmount(Long id,
                                double amount) {

        requirePositive(amount);

        Account account =
                repository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Account not found"));

        requireActive(account);

        account.setBalance(
                account.getBalance() + amount);

        repository.save(account);

        accountProducer.publishEvent(
                AccountEvent.builder()
                        .eventType("CREDIT")
                        .toAccountId(account.getId())
                        .amount(amount)
                        .build()
        );

        return "Deposited Successfully";
    }

    @Override
    public String withdrawAmount(Long id,
                                 double amount) {

        requirePositive(amount);

        Account account =
                repository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Account not found"));

        requireActive(account);

        if (account.getBalance() < amount) {
            throw new IllegalArgumentException(
                    "Insufficient Balance");
        }

        account.setBalance(
                account.getBalance() - amount);

        repository.save(account);

        accountProducer.publishEvent(
                AccountEvent.builder()
                        .eventType("DEBIT")
                        .fromAccountId(account.getId())
                        .amount(amount)
                        .build()
        );

        return "Withdraw Successful";
    }

    @Override
    public String transferAmount(Long fromId,
                                 Long toId,
                                 double amount) {

        requirePositive(amount);

        Account from =
                repository.findById(fromId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Sender not found"));

        if (from.getBalance() < amount) {
            throw new IllegalArgumentException(
                    "Insufficient Balance");
        }

        // Step 1 : Debit Sender
        from.setBalance(
                from.getBalance() - amount
        );

        repository.save(from);

        // Step 2 : Publish Saga Event
        accountProducer.publishTransferEvent(
                TransferEvent.builder()
                        .fromAccountId(fromId)
                        .toAccountId(toId)
                        .amount(amount)
                        .status("DEBIT_SUCCESS")
                        .build()
        );

        return "Transfer Initiated";
    }

    @Override
    public double getBalance(Long id) {

        Account account =
                repository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Account not found"));

        return account.getBalance();
    }

    private AccountResponseDto map(Account a) {

        return new AccountResponseDto(
                a.getId(),
                a.getAccountNo(),
                a.getBalance(),
                a.isActive(),
                a.getCustomerId(),
                a.getBranchId()
        );
    }

    @Override
    public java.util.List<AccountResponseDto> getAccountsByCustomer(Long customerId) {

        return repository.findByCustomerIdAndActiveTrue(customerId)
                .stream()
                .map(this::map)
                .toList();
    }

    private void requireActive(Account account) {
        if (!account.isActive()) {
            throw new IllegalArgumentException("Account is deactivated");
        }
    }

    private void requirePositive(double amount) {
        if (amount <= 0) {
            throw new IllegalArgumentException("Amount must be greater than 0");
        }
    }
}
