
package com.example.budget.controller;

import com.example.budget.dto.*;
import com.example.budget.service.BudgetService;
import com.example.budget.utility.ResponseStructure;
import com.example.budget.utility.RestResponseBuilder;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RequiredArgsConstructor
@RestController
public class BudgetController {

    private final BudgetService budgetService;
    private final RestResponseBuilder restResponseBuilder;

    @PostMapping
    public ResponseEntity<ResponseStructure<BudgetResponse>> createBudget(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody BudgetRequest request) {

        String ownerAuthUserId = jwt.getSubject();

        BudgetResponse budgetResponse =
                budgetService.createBudget(ownerAuthUserId, request);

        return restResponseBuilder.success(
                HttpStatus.CREATED,
                "Budget created successfully",
                budgetResponse
        );
    }

    @GetMapping
    public ResponseEntity<ResponseStructure<List<BudgetResponse>>> getUserBudget(
            @AuthenticationPrincipal Jwt jwt) {

        String ownerAuthUserId = jwt.getSubject();

        List<BudgetResponse> budgetResponses =
                budgetService.getUserBudget(ownerAuthUserId);

        return restResponseBuilder.success(
                HttpStatus.OK,
                "User budgets found",
                budgetResponses
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<ResponseStructure<BudgetResponse>> getBudgetById(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id) {

        String ownerAuthUserId = jwt.getSubject();

        BudgetResponse budgetResponse =
                budgetService.getBudgetById(id, ownerAuthUserId);

        return restResponseBuilder.success(
                HttpStatus.OK,
                "Budget found",
                budgetResponse
        );
    }

    @PatchMapping("/{id}")
    public ResponseEntity<ResponseStructure<BudgetResponse>> updateBudget(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id,
            @Valid @RequestBody BudgetRequest request) {

        String ownerAuthUserId = jwt.getSubject();

        BudgetResponse budgetResponse =
                budgetService.updateBudget(ownerAuthUserId, id, request);

        return restResponseBuilder.success(
                HttpStatus.OK,
                "Budget updated successfully",
                budgetResponse
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ResponseStructure<Void>> deleteBudget(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id) {

        String ownerAuthUserId = jwt.getSubject();

        budgetService.deleteBudget(ownerAuthUserId, id);

        return restResponseBuilder.success(
                HttpStatus.OK,
                "Budget deleted successfully",
                null
        );
    }

    @GetMapping("/overview")
    public ResponseEntity<ResponseStructure<List<BudgetOverviewResponse>>> getBudgetOverview(
            @AuthenticationPrincipal Jwt jwt) {

        String ownerAuthUserId = jwt.getSubject();
        String token = jwt.getTokenValue();

        List<BudgetOverviewResponse> budgetOverviewResponses =
                budgetService.getBudgetOverview(ownerAuthUserId, token);

        return restResponseBuilder.success(
                HttpStatus.OK,
                "Budget overview fetched successfully",
                budgetOverviewResponses
        );
    }
    @PostMapping("/affordability")
    public ResponseEntity<ResponseStructure<AffordabilityResponse>> checkAffordability(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody AffordabilityRequest request
            ){
        AffordabilityResponse response = budgetService.checkAffordability(jwt.getSubject(),
                jwt.getTokenValue(),request);
        return restResponseBuilder.success(HttpStatus.OK,"Affordability checked", response);
    }
}
