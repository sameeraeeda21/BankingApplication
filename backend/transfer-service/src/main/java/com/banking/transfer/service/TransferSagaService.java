package com.banking.transfer.service;

import com.banking.transfer.dto.TransferEvent;
import com.banking.transfer.dto.TransferRequest;
import com.banking.transfer.entity.TransferSaga;
import com.banking.transfer.kafka.TransferProducer;
import com.banking.transfer.repository.TransferSagaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class TransferSagaService {

    private final TransferSagaRepository repository;
    private final TransferProducer producer;

    public String startTransfer(
            TransferRequest request) {
        begin(request);
        return "Saga Started";
    }

    /** Waits a few seconds for the saga to finish and returns its status. */
    public String awaitOutcome(Long sagaId) {
        String status = "STARTED";
        for (int i = 0; i < 40; i++) {
            status = repository.findById(sagaId).map(TransferSaga::getStatus).orElse(status);
            if (!"STARTED".equals(status)) {
                break;
            }
            try {
                Thread.sleep(200);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                break;
            }
        }
        return status;
    }

    public Long begin(
            TransferRequest request) {

        TransferSaga saga =
                TransferSaga.builder()
                        .fromAccountId(
                                request.getFromAccountId())
                        .toAccountId(
                                request.getToAccountId())
                        .amount(
                                request.getAmount())
                        .status(
                                "STARTED")
                        .build();

        saga = repository.save(saga);

        producer.publishEvent(
                TransferEvent.builder()
                        .sagaId(
                                saga.getId())
                        .fromAccountId(
                                saga.getFromAccountId())
                        .toAccountId(
                                saga.getToAccountId())
                        .amount(
                                saga.getAmount())
                        .status(
                                "TRANSFER_INITIATED")
                        .build()
        );

        return saga.getId();
    }
}