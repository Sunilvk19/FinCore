
package com.example.auth_service.config;

import com.example.auth_service.entity.User;
import com.example.auth_service.enums.Role;
import com.example.auth_service.repository.AuthRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.dao.DataAccessException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

@Component
@Slf4j
@RequiredArgsConstructor
@EnableConfigurationProperties(AdminBootstrapProperties.class)
public class AdminBootstrapConfig implements CommandLineRunner {

    private final AuthRepository repository;
    private final PasswordEncoder passwordEncoder;
    private final AdminBootstrapProperties properties;

    @Override
    public void run(String... args) {

        if (!properties.isEnabled()) {
            log.info("Admin bootstrap is disabled.");
            return;
        }
        try {
            if (repository.existsByRole(Role.ADMIN)) {
                log.info("Admin already exists. Skipping bootstrap.");
                return;
            }
            String email = properties.getEmail();
            if (!StringUtils.hasText(email)
                    || !StringUtils.hasText(properties.getPassword())) {
                throw new IllegalStateException(
                        "Admin bootstrap credentials are missing."
                );
            }
            email = email.trim().toLowerCase();

            if (repository.findByEmail(email) != null) {
                throw new IllegalStateException(
                        "Admin email already belongs to another account."
                );
            }

            User admin = new User();
            admin.setEmail(email);
            admin.setPassword(passwordEncoder.encode(properties.getPassword()));
            admin.setRole(Role.ADMIN);
            repository.save(admin);
            log.info("Initial Admin account created successfully.");
        } catch (IllegalStateException ex) {
            log.error("Admin bootstrap configure failed: {}", ex.getMessage());
            throw ex;
        } catch (DataAccessException ex) {
            log.error("Database error during Admin bootstrap", ex);
            throw new IllegalStateException("Unable to create initial Admin. Check database configuration.", ex);
        }
    }
}
