package com.leaveease.balance.dto;

import com.leaveease.leave.entity.LeaveType;

public record LeaveBalanceResponse(
        LeaveType leaveType,
        Integer allocatedDays,
        Integer usedDays,
        Integer remainingDays
) {
}
