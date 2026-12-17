
package com.example.budget.serviceImpl;

import com.example.budget.client.ExpenseClient;
import com.example.budget.dto.BudgetOverviewResponse;
import com.example.budget.dto.BudgetRequest;
import com.example.budget.dto.BudgetResponse;
import com.example.budget.entity.Budget;
import com.example.budget.exception.UserBudgetNotFoundException;
import com.example.budget.repository.BudgetRepository;
import com.example.budget.service.BudgetService;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class BudgetServiceImpl implements BudgetService {

    private final BudgetRepository repository;
    private final ExpenseClient expenseClient;

    // Convert request DTO into Budget entity
    private Budget toEntity(BudgetRequest request, String ownerAuthUserId) {

        return Budget.builder()
                .ownerAuthUserId(ownerAuthUserId)
                .name(request.name())
                .category(request.category())
                .amountLimit(request.amountLimit())
                .period(request.period())
                .startDate(request.startDate())
                .endDate(request.endDate())
                .currencyCode(request.currencyCode())
                .build();
    }

    // Convert Budget entity into response DTO
    private BudgetResponse toResponse(Budget budget) {

        return new BudgetResponse(
                budget.getId(),
                budget.getName(),
                budget.getCategory(),
                budget.getAmountLimit(),
                budget.getPeriod(),
                budget.getStartDate(),
                budget.getEndDate(),
                budget.getCurrencyCode(),
                budget.getCreatedAt(),
                budget.getUpdatedAt()
        );
    }

    // Convert Budget details into overview response
    private BudgetOverviewResponse toOverviewResponse(
            Budget budget,
            BigDecimal totalSpent,
            BigDecimal remaining,
            BigDecimal percentage,
            String status) {

        return new BudgetOverviewResponse(
                budget.getId(),
                budget.getName(),
                budget.getCategory(),
                budget.getAmountLimit(),
                totalSpent,
                remaining,
                percentage,
                status,
                budget.getPeriod(),
                budget.getStartDate(),
                budget.getEndDate(),
                budget.getCurrencyCode()
        );
    }

    // Validate budget request
    private void validateBudgetRequest(BudgetRequest request) {

        if (request == null) {
            throw new IllegalArgumentException("Budget request cannot be null");
        }

        if (request.startDate() == null || request.endDate() == null) {
            throw new IllegalArgumentException(
                    "Budget start date and end date are required"
            );
        }

        if (request.startDate().isAfter(request.endDate())) {
            throw new IllegalArgumentException(
                    "Start date cannot be after end date"
            );
        }

        if (request.amountLimit() == null ||
                request.amountLimit().compareTo(BigDecimal.ZERO) <= 0) {

            throw new IllegalArgumentException(
                    "Budget amount limit must be greater than zero"
            );
        }

        if (request.currencyCode() == null ||
                request.currencyCode().isBlank()) {

            throw new IllegalArgumentException(
                    "Currency code is required"
            );
        }
    }

    // Validate authenticated owner
    private void validateOwner(String ownerAuthUserId) {

        if (ownerAuthUserId == null || ownerAuthUserId.isBlank()) {
            throw new IllegalArgumentException(
                    "Authenticated user ID is required"
            );
        }
    }

    // Create budget
    @Override
    @Transactional
    public BudgetResponse createBudget(
            String ownerAuthUserId,
            BudgetRequest request) {

        validateOwner(ownerAuthUserId);
        validateBudgetRequest(request);

        Budget budget = toEntity(request, ownerAuthUserId);

        Budget savedBudget = repository.save(budget);

        return toResponse(savedBudget);
    }

    // Get all budgets belonging to authenticated user
    @Override
    public List<BudgetResponse> getUserBudget(String ownerAuthUserId) {

        validateOwner(ownerAuthUserId);

        return repository.findAllByOwnerAuthUserId(ownerAuthUserId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Get budget by ID and authenticated owner
    @Override
    public BudgetResponse getBudgetById(
            Long id,
            String ownerAuthUserId) {

        validateOwner(ownerAuthUserId);

        Budget budget = repository
                .findByIdAndOwnerAuthUserId(id, ownerAuthUserId)
                .orElseThrow(() ->
                        new UserBudgetNotFoundException(
                                "User budget not found"
                        ));

        return toResponse(budget);
    }

    // Update budget
    @Override
    @Transactional
    public BudgetResponse updateBudget(
            String ownerAuthUserId,
            Long id,
            BudgetRequest request) {

        validateOwner(ownerAuthUserId);
        validateBudgetRequest(request);

        Budget budget = repository
                .findByIdAndOwnerAuthUserId(id, ownerAuthUserId)
                .orElseThrow(() ->
                        new UserBudgetNotFoundException(
                                "Budget not found"
                        ));

        budget.setName(request.name());
        budget.setCategory(request.category());
        budget.setAmountLimit(request.amountLimit());
        budget.setPeriod(request.period());
        budget.setStartDate(request.startDate());
        budget.setEndDate(request.endDate());
        budget.setCurrencyCode(request.currencyCode());

        Budget updatedBudget = repository.save(budget);

        return toResponse(updatedBudget);
    }

    // Delete budget
    @Override
    @Transactional
    public void deleteBudget(
            String ownerAuthUserId,
            Long id) {

        validateOwner(ownerAuthUserId);

        Budget budget = repository
                .findByIdAndOwnerAuthUserId(id, ownerAuthUserId)
                .orElseThrow(() ->
                        new UserBudgetNotFoundException(
                                "Budget not found"
                        ));

        repository.delete(budget);
    }

    // Generate budget overview using Expense Service
    @Override
    public List<BudgetOverviewResponse> getBudgetOverview(
            String ownerAuthUserId,
            String token) {

        validateOwner(ownerAuthUserId);

        if (token == null || token.isBlank()) {
            throw new IllegalArgumentException(
                    "Authentication token is required"
            );
        }

        List<Budget> budgets =
                repository.findAllByOwnerAuthUserId(ownerAuthUserId);

        return budgets.stream()
                .map(budget -> {

                    BigDecimal amountLimit = budget.getAmountLimit();

                    if (amountLimit == null ||
                            amountLimit.compareTo(BigDecimal.ZERO) <= 0) {

                        throw new IllegalStateException(
                                "Budget amount limit must be greater than zero"
                        );
                    }

                    // Retrieve expenses from Expense Service
                    BigDecimal totalSpent = expenseClient.getTotalExpenses(
                            budget.getCategory(),
                            budget.getStartDate(),
                            budget.getEndDate(),
                            token
                    );

                    if (totalSpent == null ||
                            totalSpent.compareTo(BigDecimal.ZERO) < 0) {

                        throw new IllegalStateException(
                                "Invalid expense summary received from Expense Service"
                        );
                    }

                    // Calculate remaining budget
                    BigDecimal remaining =
                            amountLimit.subtract(totalSpent);

                    // Calculate percentage utilization
                    BigDecimal percentage = totalSpent
                            .multiply(BigDecimal.valueOf(100))
                            .divide(
                                    amountLimit,
                                    2,
                                    RoundingMode.HALF_UP
                            );

                    // Determine budget status
                    String status;

                    if (totalSpent.compareTo(amountLimit) >= 0) {
                        status = "EXCEEDED";
                    } else if (percentage.compareTo(
                            BigDecimal.valueOf(90)) >= 0) {
                        status = "WARNING";
                    } else {
                        status = "ON_TRACK";
                    }

                    return toOverviewResponse(
                            budget,
                            totalSpent,
                            remaining,
                            percentage,
                            status
                    );
                })
                .toList();
    }
}
