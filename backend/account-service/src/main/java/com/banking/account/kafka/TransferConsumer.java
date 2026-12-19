package com.banking.account.kafka;

import com.banking.account.dto.AccountEvent;
import com.banking.account.dto.TransferEvent;
import com.banking.account.entity.Account;
import com.banking.account.repository.AccountRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class TransferConsumer {

    private final AccountRepository repository;
    private final AccountProducer producer;

    @KafkaListener(
            topics = "transfer-events",
            groupId = "account-group"
    )
    public void consume(
            TransferEvent event) {
        System.out.println(
                "ACCOUNT EVENT RECEIVED = "
                        + event.getStatus()
        );
        switch (event.getStatus()) {

            case "TRANSFER_INITIATED":
                debitSender(event);
                break;

            case "CREDIT_REQUEST":
                creditReceiver(event);
                break;

            case "COMPENSATE":
                refundSender(event);
                break;
        }
    }

    private void debitSender(
            TransferEvent event) {

        Account sender =
                repository.findById(event.getFromAccountId()).orElse(null);

        if (sender == null || !sender.isActive()
                || sender.getBalance() < event.getAmount()) {

            producer.publishTransferEvent(
                    TransferEvent.builder()
                            .sagaId(event.getSagaId())
                            .fromAccountId(event.getFromAccountId())
                            .toAccountId(event.getToAccountId())
                            .amount(event.getAmount())
                            .status("DEBIT_FAILED")
                            .build()
            );

            return;
        }

        sender.setBalance(
                sender.getBalance()
                        - event.getAmount()
        );

        repository.save(sender);

        producer.publishTransferEvent(
                TransferEvent.builder()
                        .sagaId(event.getSagaId())
                        .fromAccountId(event.getFromAccountId())
                        .toAccountId(event.getToAccountId())
                        .amount(event.getAmount())
                        .status("DEBIT_SUCCESS")
                        .build()
        );
    }

    private void creditReceiver(
            TransferEvent event) {

        try {

            if (event.getToAccountId() == 999L) {
                throw new RuntimeException(
                        "Receiver Account Failure"
                );
            }

            Account receiver =
                    repository.findById(
                                    event.getToAccountId())
                            .orElseThrow();

            if (!receiver.isActive()) {
                throw new IllegalStateException("Receiving account is deactivated");
            }

            receiver.setBalance(
                    receiver.getBalance()
                            + event.getAmount()
            );

            repository.save(receiver);

            producer.publishTransferEvent(
                    TransferEvent.builder()
                            .sagaId(event.getSagaId())
                            .fromAccountId(event.getFromAccountId())
                            .toAccountId(event.getToAccountId())
                            .amount(event.getAmount())
                            .status("CREDIT_SUCCESS")
                            .build()
            );

            // record the completed transfer in transaction history
            producer.publishAccountEvent(
                    AccountEvent.builder()
                            .eventType("TRANSFER")
                            .fromAccountId(event.getFromAccountId())
                            .toAccountId(event.getToAccountId())
                            .amount(event.getAmount())
                            .build()
            );

        } catch (Exception ex) {

            producer.publishTransferEvent(
                    TransferEvent.builder()
                            .sagaId(event.getSagaId())
                            .fromAccountId(event.getFromAccountId())
                            .toAccountId(event.getToAccountId())
                            .amount(event.getAmount())
                            .status("CREDIT_FAILED")
                            .build()
            );
        }
    }

    private void refundSender(
            TransferEvent event) {

        Account sender =
                repository.findById(
                                event.getFromAccountId())
                        .orElseThrow();

        sender.setBalance(
                sender.getBalance()
                        + event.getAmount()
        );

        repository.save(sender);

        producer.publishTransferEvent(
                TransferEvent.builder()
                        .sagaId(event.getSagaId())
                        .fromAccountId(event.getFromAccountId())
                        .toAccountId(event.getToAccountId())
                        .amount(event.getAmount())
                        .status("COMPENSATION_SUCCESS")
                        .build()
        );
    }
}