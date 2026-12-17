package com.example.auth_service.dto;

import com.example.auth_service.enums.Role;

public record UserResponse(
    Long id, String email, Role role
) {
}
