package com.sunil.expense.dto;

import com.sunil.expense.enums.TransactionType;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record ExpenseResponse(

        Long id,
        String ownerAuthUserId,
        TransactionType type,
        BigDecimal amount,
        String category,
        String description,
        LocalDate transactionDate,
        String paymentMethod,
        String currencyCode,
        LocalDateTime createdAt,
        LocalDateTime updatedAt

) {
}