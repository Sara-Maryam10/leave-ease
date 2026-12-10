package com.leaveease.user.dto;

import java.time.LocalDateTime;

public record EmployeeResponse(
        Long id,
        String fullName,
        String email,
        String role,
        LocalDateTime createdAt
) {
}
