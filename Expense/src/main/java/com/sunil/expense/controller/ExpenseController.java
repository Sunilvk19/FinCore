package com.sunil.expense.controller;


import com.sunil.expense.dto.ExpenseRequest;
import com.sunil.expense.dto.ExpenseResponse;
import com.sunil.expense.enums.TransactionType;
import com.sunil.expense.service.ExpenseService;
import com.sunil.expense.utility.ResponseStructure;
import com.sunil.expense.utility.RestResponseBuilder;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@RestController
@RequestMapping("/api/v1/expenses")
@RequiredArgsConstructor
public class ExpenseController {
    private final ExpenseService service;
    private final RestResponseBuilder responseBuilder;

    @PostMapping
    public ResponseEntity<ResponseStructure<ExpenseResponse>> createTransaction(
            @Valid @RequestBody ExpenseRequest request,
            Authentication authentication){
        String ownerAuthUserId = authentication.getName();
        ExpenseResponse expenseResponse = service.createTransaction(request, ownerAuthUserId);
        return responseBuilder.success(HttpStatus.CREATED,"Expense Created Successfully", expenseResponse);
    }

    @GetMapping("/all")
    public ResponseEntity<ResponseStructure<Page<ExpenseResponse>>> getAllTransaction(
            @PageableDefault(
                    size = 10,
                    sort = "transactionDate",
                    direction = Sort.Direction.ASC)
            Pageable pageable,
            Authentication authentication){
        String ownerAuthUserId = authentication.getName();
        Page<ExpenseResponse> responsePage = service.getAllTransaction(ownerAuthUserId, pageable);
        return responseBuilder.success(HttpStatus.OK,"Expense list", responsePage);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ResponseStructure<ExpenseResponse>> getTransactionById(
            @PathVariable Long id,
            Authentication authentication){
        String ownerUserId = authentication.getName();
        ExpenseResponse response = service.getTransactionById(id,ownerUserId);
        return responseBuilder.success(HttpStatus.OK,"Expense found", response);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ResponseStructure<ExpenseResponse>> updateTransaction(
            @PathVariable Long id,
            @Valid @RequestBody ExpenseRequest expenseRequest,
            Authentication authentication){
        String ownerUserId = authentication.getName();
        ExpenseResponse expenseResponse = service.updateTransaction(id, expenseRequest, ownerUserId);
        return responseBuilder.success(HttpStatus.OK, "Expense updated", expenseResponse);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ResponseStructure<Object>> deleteTransaction(
            @PathVariable Long id,
            Authentication authentication){
        String userId = authentication.getName();
        service.deleteTransaction(id, userId);
        return responseBuilder.success(HttpStatus.OK, "Expense deleted", null);
    }

    @GetMapping
    public ResponseEntity<ResponseStructure<Page<ExpenseResponse>>> filterTransaction(
            Authentication authentication,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) TransactionType type,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            Pageable pageable
    ){
        String userId = authentication.getName();
        Page<ExpenseResponse> expenseResponses = service.filterTransaction(userId,type,pageable,category,startDate,endDate);
        return responseBuilder.success(HttpStatus.OK, "filter applied successfully", expenseResponses);
    }
    @GetMapping("/summary")
    public ResponseEntity<ResponseStructure<BigDecimal>> getTotalExpenses(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam String category,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate){
        String ownerAuthUserId = jwt.getSubject();
        BigDecimal total = service.getTotalExpenses(ownerAuthUserId, category, startDate, endDate);
        return responseBuilder.success(HttpStatus.OK,"Total expenses calculated successfully", total);
    }
}
