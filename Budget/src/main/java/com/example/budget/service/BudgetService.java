package com.example.budget.service;

import com.example.budget.dto.*;
import jakarta.validation.Valid;
import org.jspecify.annotations.Nullable;

import java.util.List;

public interface BudgetService {
    BudgetResponse createBudget(String ownerAuhUserId, BudgetRequest request);
    List<BudgetResponse> getUserBudget(String ownerAuthUserId);
    BudgetResponse getBudgetById(Long id, String ownerAuthId);
    BudgetResponse updateBudget(String ownerAuthUserId, Long id, BudgetRequest request);
    void deleteBudget(String ownerAuthUserId, Long id);
    List<BudgetOverviewResponse> getBudgetOverview(String ownerAuthUserId, String token);

    AffordabilityResponse checkAffordability(@Nullable String ownerAuthUserId,String token, @Valid AffordabilityRequest request);
}
