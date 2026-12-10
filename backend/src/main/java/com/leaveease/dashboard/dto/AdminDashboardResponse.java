package com.leaveease.dashboard.dto;

public record AdminDashboardResponse(
        long totalEmployees,
        long totalLeaveRequests,
        long pendingRequests,
        long approvedRequests,
        long rejectedRequests
) {
}
