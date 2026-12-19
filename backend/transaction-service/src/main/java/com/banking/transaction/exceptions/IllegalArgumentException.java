package com.banking.transaction.exceptions;

public class IllegalArgumentException
        extends RuntimeException {

    public IllegalArgumentException(String message) {
        super(message);
    }
}