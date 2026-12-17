package com.example.budget.service;

import com.example.budget.dto.BudgetOverviewResponse;
import com.example.budget.dto.BudgetRequest;
import com.example.budget.dto.BudgetResponse;

import java.util.List;

public interface BudgetService {
    BudgetResponse createBudget(String ownerAuhUserId, BudgetRequest request);
    List<BudgetResponse> getUserBudget(String ownerAuthUserId);
    BudgetResponse getBudgetById(Long id, String ownerAuthId);
    BudgetResponse updateBudget(String ownerAuthUserId, Long id, BudgetRequest request);
    void deleteBudget(String ownerAuthUserId, Long id);
    List<BudgetOverviewResponse> getBudgetOverview(String ownerAuthUserId, String token);
}
