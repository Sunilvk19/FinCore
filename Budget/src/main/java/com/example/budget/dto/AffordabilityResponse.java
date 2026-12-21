package com.example.budget.dto;

import java.math.BigDecimal;
import java.util.List;

public record AffordabilityResponse(
        String verdict,
        String message,
        String category,
        BigDecimal amount,
        List<AffordabilityImpact> impacts
) {
}
