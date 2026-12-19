package com.banking.transfer.repository;

import com.banking.transfer.entity.TransferSaga;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TransferSagaRepository
        extends JpaRepository<TransferSaga, Long> {
}