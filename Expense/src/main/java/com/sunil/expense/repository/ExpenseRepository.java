
package com.sunil.expense.repository;

import com.sunil.expense.entity.Expense;
import com.sunil.expense.enums.TransactionType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;

public interface ExpenseRepository extends JpaRepository<Expense, Long>, JpaSpecificationExecutor<Expense> {
    Page<Expense> findByOwnerAuthUserId(
            String ownerAuthUserId,
            Pageable pageable
    );
    Optional<Expense> findByIdAndOwnerAuthUserId(
            Long id,
            String ownerAuthUserId
    );
    @Query("""
    SELECT COALESCE(SUM(e.amount), 0)
    FROM Expense e
    WHERE e.ownerAuthUserId = :ownerAuthUserId
      AND e.category = :category
      AND e.type = :transactionType
      AND e.transactionDate BETWEEN :startDate AND :endDate
""")
    BigDecimal getTotalExpenses(
            @Param("ownerAuthUserId") String ownerAuthUserId,
            @Param("category") String category,
            @Param("transactionType") TransactionType transactionType,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );
}
