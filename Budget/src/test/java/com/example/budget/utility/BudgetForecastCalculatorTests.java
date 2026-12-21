package com.example.budget.utility;

import com.example.budget.dto.BudgetForecast;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.*;

class BudgetForecastCalculatorTests {

    @Test
    void rejectsInvalidBudgetInput() {
        BudgetForecast forecast = BudgetForecastCalculator.forecast(
                BigDecimal.ZERO,
                BigDecimal.ZERO,
                LocalDate.of(2026, 1, 10),
                LocalDate.of(2026, 1, 1),
                LocalDate.of(2026, 1, 5)
        );

        assertEquals(BudgetForecastCalculator.NOT_ACTIVE, forecast.paceStatus());
    }

    @Test
    void marksBudgetExceededAfterLimitIsReached() {
        AffordabilityImpactResult result = assess(
                new BigDecimal("100"),
                new BigDecimal("100"),
                new BigDecimal("1")
        );

        assertEquals(BudgetForecastCalculator.NO, result.verdict());
    }

    private AffordabilityImpactResult assess(
            BigDecimal limit,
            BigDecimal spent,
            BigDecimal amount) {
        var impact = BudgetForecastCalculator.assess(
                1L,
                "Food",
                "USD",
                limit,
                spent,
                LocalDate.of(2026, 1, 1),
                LocalDate.of(2026, 1, 31),
                LocalDate.of(2026, 1, 15),
                amount
        );
        return new AffordabilityImpactResult(impact.verdict());
    }

    private record AffordabilityImpactResult(String verdict) {
    }
}
