package com.example.budget.dto;

import com.example.budget.enums.BudgetPeriod;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record BudgetResponse(
        Long id,
        String name,
        String category,
        BigDecimal amountLimit,
        BudgetPeriod period,
        LocalDate startDate,
        LocalDate endDate,
        String currencyCode,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}