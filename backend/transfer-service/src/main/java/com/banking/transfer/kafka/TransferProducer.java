package com.banking.transfer.kafka;

import com.banking.transfer.dto.TransferEvent;
import lombok.RequiredArgsConstructor;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class TransferProducer {

    private final KafkaTemplate<String,Object> kafkaTemplate;

    public void publishEvent(
            TransferEvent event) {

        kafkaTemplate.send(
                "transfer-events",
                event
        );

        System.out.println(
                "Saga Event Published : "
                        + event.getStatus()
        );
    }
}