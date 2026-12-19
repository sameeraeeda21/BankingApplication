package com.banking.transfer.kafka;

import com.banking.transfer.dto.TransferEvent;
import com.banking.transfer.entity.TransferSaga;
import com.banking.transfer.repository.TransferSagaRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class TransferConsumer {

    private final TransferSagaRepository repository;
    private final TransferProducer producer;

    @KafkaListener(
            topics = "transfer-events",
            groupId = "transfer-group-v2"
    )
    public void consume(
            TransferEvent event) {
        System.out.println(
                "EVENT RECEIVED = "
                        + event.getStatus()
        );
        switch (event.getStatus()) {

            case "DEBIT_SUCCESS":
                handleDebitSuccess(event);
                break;

            case "DEBIT_FAILED":
                markFailed(event);
                break;

            case "CREDIT_SUCCESS":
                markCompleted(event);
                break;

            case "CREDIT_FAILED":
                startCompensation(event);
                break;

            case "COMPENSATION_SUCCESS":
                markCompensated(event);
                break;
        }
    }

    private void handleDebitSuccess(
            TransferEvent event) {

        producer.publishEvent(
                TransferEvent.builder()
                        .sagaId(event.getSagaId())
                        .fromAccountId(event.getFromAccountId())
                        .toAccountId(event.getToAccountId())
                        .amount(event.getAmount())
                        .status("CREDIT_REQUEST")
                        .build()
        );

        log.info("Credit Request Published");
    }

    private void markCompleted(
            TransferEvent event) {

        TransferSaga saga =
                repository.findById(
                                event.getSagaId())
                        .orElseThrow();

        saga.setStatus(
                "COMPLETED"
        );

        repository.save(saga);

        log.info(
                "Saga Completed"
        );
    }

    private void markFailed(
            TransferEvent event) {

        TransferSaga saga =
                repository.findById(
                                event.getSagaId())
                        .orElseThrow();

        saga.setStatus(
                "FAILED"
        );

        repository.save(saga);

        log.info(
                "Saga Failed"
        );
    }

    private void startCompensation(
            TransferEvent event) {

        producer.publishEvent(
                TransferEvent.builder()
                        .sagaId(event.getSagaId())
                        .fromAccountId(event.getFromAccountId())
                        .toAccountId(event.getToAccountId())
                        .amount(event.getAmount())
                        .status("COMPENSATE")
                        .build()
        );

        log.info(
                "Compensation Started"
        );
    }

    private void markCompensated(
            TransferEvent event) {

        TransferSaga saga =
                repository.findById(
                                event.getSagaId())
                        .orElseThrow();

        saga.setStatus(
                "COMPENSATED"
        );

        repository.save(saga);

        log.info(
                "Saga Compensated"
        );
    }
}