package com.sunil.cusotmerservice.dto;

import com.sunil.cusotmerservice.enums.CustomerStatus;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record CustomerResponse(
        Long id,
        String firstName,
        String lastName,
        String phoneNumber,
        LocalDate dateOfBirth,
        String address,
        String preferredCurrency,
        String timeZone,
        CustomerStatus status,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {}