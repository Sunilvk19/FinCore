package com.sunil.expense.service;


import com.sunil.expense.dto.ExpenseRequest;
import com.sunil.expense.dto.ExpenseResponse;
import com.sunil.expense.enums.TransactionType;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.time.LocalDate;

public interface ExpenseService {

    ExpenseResponse createTransaction(@Valid ExpenseRequest request, String ownerAuthUserId);

    Page<ExpenseResponse> getAllTransaction(String ownerAuthUserId, Pageable pageable);

    ExpenseResponse getTransactionById(Long id, String ownerUserId);


    ExpenseResponse updateTransaction(Long id, @Valid ExpenseRequest expenseRequest, String ownerAuthUserId);

    void deleteTransaction(Long id, String ownerAuthUserId);

    Page<ExpenseResponse> filterTransaction(String ownerAuthUserId, TransactionType type, Pageable pageable, String category, LocalDate startDate, LocalDate endDate);

    BigDecimal getTotalExpenses(String ownerAuthUserId, String category, LocalDate startDate, LocalDate endDate);
}
