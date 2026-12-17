package com.example.budget.exception;

public class UserBudgetNotFoundException extends RuntimeException {
    public UserBudgetNotFoundException(String message) {
        super(message);
    }
}
