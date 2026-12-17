package com.sunil.expense.specification;

import com.sunil.expense.entity.Expense;
import com.sunil.expense.enums.TransactionType;
import org.springframework.data.jpa.domain.Specification;

import java.time.LocalDate;

public class ExpenseSpecification {
    public static Specification<Expense> hasOwner(String ownerAuthUserId) {

        return (root, query, criteriaBuilder) ->
                criteriaBuilder.equal(
                        root.get("ownerAuthUserId"),
                        ownerAuthUserId
                );
    }
    public static Specification<Expense> hasType(TransactionType transactionType){
        return ((root, query, criteriaBuilder) ->
                criteriaBuilder.equal(
                        root.get("type"),
                        transactionType
                ));
    }
    public static Specification<Expense> hasCategory(String category){
        return ((root, query, criteriaBuilder) ->
                criteriaBuilder.equal(
                        root.get("category"),
                        category
                ));
    }
    public static Specification<Expense> hasDateBetween(LocalDate startDate, LocalDate endDate){
        return (root, query, criteriaBuilder) ->
                criteriaBuilder.between(root.get("transactionDate"),startDate,endDate);
    }
}
