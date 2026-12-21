
package com.example.budget.dto;

import com.example.budget.enums.BudgetPeriod;

import java.math.BigDecimal;
import java.time.LocalDate;

public record BudgetOverviewResponse(
        Long budgetId,
        String name,
        String category,
        BigDecimal budgetLimit,
        BigDecimal totalSpent,
        BigDecimal remainingAmount,
        BigDecimal percentageUsed,
        String status,
        BudgetPeriod period,
        LocalDate startDate,
        LocalDate endDate,
        String currencyCode,
        BudgetForecast forecast
) {
}
