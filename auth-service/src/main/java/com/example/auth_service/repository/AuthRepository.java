package com.example.auth_service.repository;

import com.example.auth_service.entity.User;
import com.example.auth_service.enums.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AuthRepository extends JpaRepository<User, Long> {
    User findByEmail(String email);

    boolean existsByRole(Role role);

    boolean existsByEmail(String email);
}
