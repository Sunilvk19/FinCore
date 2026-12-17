package com.example.budget.repository;

import aj.org.objectweb.asm.commons.Remapper;
import com.example.budget.entity.Budget;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BudgetRepository extends JpaRepository<Budget, Long> {
    List<Budget> findAllByOwnerAuthUserId(String ownerAuthUserId);

    Optional<Budget> findByIdAndOwnerAuthUserId(Long id, String ownerAuthUserId);
}
