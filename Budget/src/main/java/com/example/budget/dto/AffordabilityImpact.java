package com.example.budget.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record AffordabilityImpact(
        Long budgetId,
        String budgetName,
        String currencyCode,
        String verdict,
        BigDecimal remainingBefore,
        BigDecimal remainingAfter,
        BigDecimal percentageUsedAfter,
        BigDecimal projectedTotalAfter,
        LocalDate projectedExhaustionDateAfter,
        int daysLeft,
        BigDecimal safeDailySpendAfter
) {
}
