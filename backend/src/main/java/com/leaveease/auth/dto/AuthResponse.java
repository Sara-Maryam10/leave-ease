package com.leaveease.auth.dto;

public record AuthResponse(
        String accessToken,
        String tokenType,
        Long expiresIn,
        Long userId,
        String fullName,
        String email,
        String role
) {
}
