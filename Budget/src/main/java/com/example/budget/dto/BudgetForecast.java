package com.example.budget.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record BudgetForecast(
        String paceStatus,
        int daysElapsed,
        int daysLeft,
        BigDecimal dailyBurnRate,
        BigDecimal projectedTotal,
        LocalDate projectedExhustionDate,
        BigDecimal safeDailySpend
) {
}
