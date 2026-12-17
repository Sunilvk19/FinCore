package com.sunil.cusotmerservice.excpetion;

public class CustomerIsNotFoundException extends RuntimeException {
    public CustomerIsNotFoundException(String message) {
        super(message);
    }
}
