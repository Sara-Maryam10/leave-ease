package com.leaveease.dashboard.service;

import com.leaveease.dashboard.dto.AdminDashboardResponse;
import com.leaveease.leave.entity.LeaveStatus;
import com.leaveease.leave.repository.LeaveRequestRepository;
import com.leaveease.user.entity.Role;
import com.leaveease.user.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminDashboardService {

    private final UserRepository userRepository;
    private final LeaveRequestRepository leaveRequestRepository;

    public AdminDashboardService(
            UserRepository userRepository,
            LeaveRequestRepository leaveRequestRepository
    ) {
        this.userRepository = userRepository;
        this.leaveRequestRepository = leaveRequestRepository;
    }

    @Transactional(readOnly = true)
    public AdminDashboardResponse getDashboardStatistics() {
        return new AdminDashboardResponse(
                userRepository.countByRole(Role.EMPLOYEE),
                leaveRequestRepository.count(),
                leaveRequestRepository.countByStatus(LeaveStatus.PENDING),
                leaveRequestRepository.countByStatus(LeaveStatus.APPROVED),
                leaveRequestRepository.countByStatus(LeaveStatus.REJECTED)
        );
    }
}
