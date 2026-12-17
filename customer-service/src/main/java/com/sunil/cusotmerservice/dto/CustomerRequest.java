package com.sunil.cusotmerservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record CustomerRequest(
        @NotBlank(message = "First name is required")
        @Size(max = 100)
        String firstName,
        @NotBlank(message = "Second name is required")
        @Size(max = 100)
        String lastName,
        @Pattern(regexp = "^$|^[+]?[0-9]{10,15}$",
        message = "Invalid Phone number")
        String phoneNumber,
        @Past(message = "Date of birth must be in past")
        LocalDate dateOfBirth,
        @Size(max = 500)
        String address
) {}