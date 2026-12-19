package com.banking.account.kafka;

import com.banking.account.dto.AccountEvent;
import com.banking.account.dto.TransferEvent;
import lombok.RequiredArgsConstructor;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AccountProducer {

    private final KafkaTemplate<String, Object> kafkaTemplate;

    public void publishAccountEvent(
            AccountEvent event) {

        kafkaTemplate.send(
                "account-events",
                event
        );

        System.out.println(
                "Account Event Published : "
                        + event.getEventType()
        );
    }

    public void publishTransferEvent(
            TransferEvent event) {

        kafkaTemplate.send(
                "transfer-events",
                event
        );

        System.out.println(
                "Transfer Saga Event Published : "
                        + event.getStatus()
        );
    }

    // Backward compatibility with existing code
    public void publishEvent(
            AccountEvent event) {

        publishAccountEvent(event);
    }

}