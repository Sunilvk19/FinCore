package com.example.budget.dto;

import com.example.budget.enums.BudgetPeriod;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;

public record BudgetRequest(

        @NotBlank(message = "Budget name is required")
        String name,

        @NotBlank(message = "Category is required")
        String category,

        @NotNull(message = "Budget amount is required")
        @DecimalMin(value = "0.01",
                message = "Budget amount must be greater than zero")
        @Digits(integer = 12, fraction = 2)
        BigDecimal amountLimit,

        @NotNull(message = "Budget period is required")
        BudgetPeriod period,

        @NotNull(message = "Start date is required")
        LocalDate startDate,

        @NotNull(message = "End date is required")
        LocalDate endDate,

        @NotBlank(message = "Currency code is required")
        String currencyCode

) {}