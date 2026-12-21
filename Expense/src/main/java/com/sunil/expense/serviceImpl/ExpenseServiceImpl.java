package com.sunil.expense.serviceImpl;

import com.sunil.expense.dto.ExpenseRequest;
import com.sunil.expense.dto.ExpenseResponse;
import com.sunil.expense.entity.Expense;
import com.sunil.expense.enums.TransactionType;
import com.sunil.expense.exception.TransactionNotFoundException;
import com.sunil.expense.repository.ExpenseRepository;
import com.sunil.expense.service.ExpenseService;
import com.sunil.expense.specification.ExpenseSpecification;
import lombok.AllArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Locale;

@Service
@AllArgsConstructor
public class ExpenseServiceImpl implements ExpenseService {
    private final ExpenseRepository repository;
    private static Expense toEntity(ExpenseRequest request, String ownerAuthUserId) {
        return Expense.builder()
                .type(request.type())
                .category(request.category())
                .amount(request.amount())
                .currencyCode(request.currencyCode())
                .description(request.description())
                .ownerAuthUserId(ownerAuthUserId)
                .transactionDate(request.transactionDate())
                .paymentMethod(request.paymentMethod())
                .build();
    }

    private ExpenseResponse toResponse(Expense expense) {
        return new ExpenseResponse(
                expense.getId(),
                expense.getOwnerAuthUserId(),
                expense.getType(),
                expense.getAmount(),
                expense.getCategory(),
                expense.getDescription(),
                expense.getTransactionDate(),
                expense.getPaymentMethod(),
                expense.getCurrencyCode(),
                expense.getCreatedAt(),
                expense.getUpdatedAt()
        );
    }
    @Override
    @Transactional
    public ExpenseResponse createTransaction(ExpenseRequest request, String ownerAuthUserId) {
        Expense expense = toEntity(request, ownerAuthUserId);
        Expense saveExpense = repository.save(expense);
        return toResponse(saveExpense);
    }
    @Override
    @Transactional(readOnly = true)
    public Page<ExpenseResponse> getAllTransaction(String ownerAuthUserId, Pageable pageable) {
        return repository.findByOwnerAuthUserId(ownerAuthUserId, pageable).map(this::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public ExpenseResponse getTransactionById(Long id, String ownerUserId) {
        Expense expense = repository.findByIdAndOwnerAuthUserId(id, ownerUserId)
                .orElseThrow(() -> new TransactionNotFoundException("Expense not found"));
        return toResponse(expense);
    }

    @Override
    public ExpenseResponse updateTransaction(Long id, ExpenseRequest expenseRequest, String ownerAuthUserId) {
        Expense existingExpense = repository.findByIdAndOwnerAuthUserId(id, ownerAuthUserId)
                .orElseThrow(()-> new TransactionNotFoundException("Transaction is not found"));
        existingExpense.setType(expenseRequest.type());
        existingExpense.setAmount(expenseRequest.amount());
        existingExpense.setCurrencyCode(expenseRequest.currencyCode());
        existingExpense.setCategory(expenseRequest.category());
        existingExpense.setDescription(expenseRequest.description());
        existingExpense.setPaymentMethod(expenseRequest.paymentMethod());
        existingExpense.setTransactionDate(expenseRequest.transactionDate());

        Expense saveExpense = repository.save(existingExpense);
        return toResponse(saveExpense);
    }

    @Override
    @Transactional
    public void deleteTransaction(Long id, String ownerAuthUserId) {
        Expense expense = repository.findByIdAndOwnerAuthUserId(id, ownerAuthUserId)
                .orElseThrow(() -> new TransactionNotFoundException("Expense not found"));
        repository.delete(expense);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ExpenseResponse> filterTransaction(String ownerAuthUserId, TransactionType type, Pageable pageable, String category, LocalDate startDate, LocalDate endDate) {
        Specification<Expense> specification = ExpenseSpecification.hasOwner(ownerAuthUserId);
        if(type != null){
            specification =  specification.and(ExpenseSpecification.hasType(type));
        }
        if (category != null && !category.isBlank()) {
            specification = specification.and(
                    ExpenseSpecification.hasCategory(category.trim().toUpperCase(Locale.ROOT)));
        }
        if(startDate != null && endDate != null){
            if(startDate.isAfter(endDate)){
                throw new IllegalArgumentException("Start date cannot be after end date");
            }
            specification = specification.and(ExpenseSpecification.hasDateBetween(startDate, endDate));
        }
        return repository.findAll(specification, pageable).map(this::toResponse);
    }

    @Override
    @Cacheable(value = "expenseSummary", key = "#p0 + ':' + #p1 + ':' + #p2 + ':' + #p3")
    @CacheEvict(value = "expenseSummary", allEntries = true)
    @Transactional(readOnly = true)
    public BigDecimal getTotalExpenses(String ownerAuthUserId,
                                       String category,
                                       LocalDate startDate,
                                       LocalDate endDate) {
        if (ownerAuthUserId == null || ownerAuthUserId.isBlank()) {
            throw new IllegalArgumentException("User ID is required");
        }

        if (category == null || category.isBlank()) {
            throw new IllegalArgumentException("Category is required");
        }
        if (startDate == null || endDate == null){
            throw new IllegalArgumentException("Start date and end date are required");
        }
        if (startDate.isAfter(endDate)){
            throw new IllegalArgumentException("Start date cannot be after end date");
        }
        String normalizeCategory = category.trim().toUpperCase();
        BigDecimal total = repository.getTotalExpenses(ownerAuthUserId,
                normalizeCategory,TransactionType.EXPENSE,startDate,endDate);
        return total != null ? total : BigDecimal.ZERO;
    }
}
