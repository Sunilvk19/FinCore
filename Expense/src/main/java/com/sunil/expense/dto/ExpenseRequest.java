package com.sunil.expense.dto;

import com.sunil.expense.enums.TransactionType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;

public record ExpenseRequest(

        @NotNull(message = "Transaction type is required")
        TransactionType type,

        @NotNull(message = "Amount is required")
        @DecimalMin(value = "0.01", message = "Amount must be greater than zero")
        @Digits(integer = 12, fraction = 2,
                message = "Amount can have maximum 12 integer digits and 2 decimal places")
        BigDecimal amount,

        @NotBlank(message = "Category is required")
        String category,

        String description,

        @NotNull(message = "Transaction date is required")
        LocalDate transactionDate,

        String paymentMethod,

        @NotBlank(message = "Currency code is required")
        String currencyCode

) {
}