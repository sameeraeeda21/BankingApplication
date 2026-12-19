package com.banking.transaction.kafka;

import com.banking.transaction.dto.AccountEvent;
import com.banking.transaction.entity.Transaction;
import com.banking.transaction.enums.TransactionType;
import com.banking.transaction.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
@Slf4j
@RequiredArgsConstructor
public class TransactionConsumer {

    private final TransactionRepository transactionRepository;

    @KafkaListener(
            topics = "account-events",
            groupId = "transaction-group"
    )
    public void consume(AccountEvent event) {

        Transaction transaction = new Transaction();

        transaction.setAmount(event.getAmount());

        transaction.setType(
                TransactionType.valueOf(event.getEventType())
        );
        transaction.setFromAccountId(
                event.getFromAccountId()
        );

        transaction.setToAccountId(
                event.getToAccountId()
        );
        transaction.setTimestamp(LocalDateTime.now());

        transaction.setLocation("Kafka");

        transactionRepository.save(transaction);

        log.info("Transaction Saved Successfully");
    }
}