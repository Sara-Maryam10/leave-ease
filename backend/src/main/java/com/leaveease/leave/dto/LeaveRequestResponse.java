package com.leaveease.leave.dto;

import com.leaveease.leave.entity.LeaveStatus;
import com.leaveease.leave.entity.LeaveType;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record LeaveRequestResponse(
        Long id,
        Long employeeId,
        String employeeName,
        String employeeEmail,
        LeaveType leaveType,
        LocalDate startDate,
        LocalDate endDate,
        Integer totalDays,
        String reason,
        LeaveStatus status,
        String rejectionReason,
        LocalDateTime createdAt
) {
}
