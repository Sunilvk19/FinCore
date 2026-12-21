package com.example.budget.utility;

import com.example.budget.dto.AffordabilityImpact;
import com.example.budget.dto.BudgetForecast;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

public final class BudgetForecastCalculator {

    public static final String EXCEEDED = "EXCEEDED";
    public static final String OVER_PACE = "OVER_PACE";
    public static final String ON_PACE = "ON_PACE";
    public static final String NOT_ACTIVE = "NOT_ACTIVE";

    public static final String YES = "YES";
    public static final String RISKY = "RISKY";
    public static final String NO = "NO";

    /** A purchase that leaves less than this share of the limit unused is flagged as risky. */
    private static final BigDecimal RISKY_USAGE_PERCENT = BigDecimal.valueOf(90);
    private static final BigDecimal HUNDRED = BigDecimal.valueOf(100);

    public static boolean isActive(LocalDate start, LocalDate end, LocalDate today) {
        if (start == null || end == null || today == null) {
            return false;
        }
        return !today.isBefore(start) && !today.isAfter(end);
    }

    public static BudgetForecast forecast(BigDecimal limit, BigDecimal spent,
                                          LocalDate start, LocalDate end, LocalDate today) {
        if (limit == null || limit.signum() <= 0 ||
                spent == null || spent.signum() < 0 ||
                start == null || end == null || today == null ||
                start.isAfter(end)) {
            return new BudgetForecast(NOT_ACTIVE, 0, 0, BigDecimal.ZERO, spent, null, BigDecimal.ZERO);
        }
        if (!isActive(start, end, today)) {
            return new BudgetForecast(NOT_ACTIVE, 0, 0, BigDecimal.ZERO, spent, null, BigDecimal.ZERO);
        }
        return project(limit, spent, BigDecimal.ZERO, start, end, today);
    }

    /** Impact of buying something for {@code amount} on a budget that is active today. */
    public static AffordabilityImpact assess(Long budgetId, String budgetName, String currency,
                                             BigDecimal limit, BigDecimal spent,
                                             LocalDate start, LocalDate end, LocalDate today,
                                             BigDecimal amount) {
        BigDecimal remainingBefore = limit.subtract(spent);
        BigDecimal spentAfter = spent.add(amount);
        BigDecimal remainingAfter = limit.subtract(spentAfter);
        BigDecimal percentAfter = percent(spentAfter, limit);

        BudgetForecast after = project(limit, spent, amount, start, end, today);

        String verdict;
        if (remainingAfter.signum() < 0) {
            verdict = NO;
        } else if (percentAfter.compareTo(RISKY_USAGE_PERCENT) >= 0
                || OVER_PACE.equals(after.paceStatus())) {
            verdict = RISKY;
        } else {
            verdict = YES;
        }

        return new AffordabilityImpact(budgetId, budgetName, currency, verdict,
                remainingBefore, remainingAfter, percentAfter,
                after.projectedTotal(), after.projectedExhustionDate(),
                after.daysLeft(), after.safeDailySpend());
    }

    /** Worst verdict wins: NO > RISKY > YES. */
    public static String worst(String a, String b) {
        return rank(a) >= rank(b) ? a : b;
    }

    private static int rank(String verdict) {
        return switch (verdict) {
            case NO -> 2;
            case RISKY -> 1;
            default -> 0;
        };
    }

    // ---- internals ----

    /**
     * @param oneOff a planned purchase added on top of the current pace (ZERO for a plain forecast)
     */
    private static BudgetForecast project(BigDecimal limit, BigDecimal spent, BigDecimal oneOff,
                                          LocalDate start, LocalDate end, LocalDate today) {
        int totalDays = (int) ChronoUnit.DAYS.between(start, end) + 1;
        int daysElapsed = (int) ChronoUnit.DAYS.between(start, today) + 1;
        int daysLeft = totalDays - daysElapsed;

        BigDecimal burn = spent.divide(BigDecimal.valueOf(daysElapsed), 2, RoundingMode.HALF_UP);
        BigDecimal projected = spent.multiply(BigDecimal.valueOf(totalDays))
                .divide(BigDecimal.valueOf(daysElapsed), 2, RoundingMode.HALF_UP)
                .add(oneOff);

        BigDecimal remaining = limit.subtract(spent).subtract(oneOff);
        BigDecimal safeDaily = remaining.signum() <= 0
                ? BigDecimal.ZERO
                : remaining.divide(BigDecimal.valueOf(Math.max(daysLeft, 1)), 2, RoundingMode.DOWN);

        String pace;
        LocalDate exhaustion = null;
        if (remaining.signum() <= 0) {
            pace = EXCEEDED;
        } else if (projected.compareTo(limit) > 0) {
            pace = OVER_PACE;
            // spent > 0 is guaranteed here (projected > limit > 0). Use the exact ratio, not the rounded burn rate.
            long daysUntil = remaining.multiply(BigDecimal.valueOf(daysElapsed))
                    .divide(spent, 0, RoundingMode.CEILING).longValue();
            LocalDate hit = today.plusDays(daysUntil);
            exhaustion = hit.isAfter(end) ? null : hit;
        } else {
            pace = ON_PACE;
        }

        return new BudgetForecast(pace, daysElapsed, daysLeft, burn, projected, exhaustion, safeDaily);
    }

    private static BigDecimal percent(BigDecimal part, BigDecimal whole) {
        return part.multiply(HUNDRED).divide(whole, 2, RoundingMode.HALF_UP);
    }
}

