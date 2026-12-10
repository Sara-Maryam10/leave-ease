package com.leaveease.leave.service;

import com.leaveease.balance.repository.LeaveBalanceRepository;
import com.leaveease.leave.dto.ApplyLeaveRequest;
import com.leaveease.leave.dto.LeaveRequestResponse;
import com.leaveease.leave.entity.LeaveRequest;
import com.leaveease.leave.entity.LeaveStatus;
import com.leaveease.leave.repository.LeaveRequestRepository;
import com.leaveease.user.entity.User;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class LeaveService {

    private final LeaveRequestRepository leaveRequestRepository;
    private final LeaveBalanceRepository leaveBalanceRepository;

    public LeaveService(
            LeaveRequestRepository leaveRequestRepository,
            LeaveBalanceRepository leaveBalanceRepository
    ) {
        this.leaveRequestRepository = leaveRequestRepository;
        this.leaveBalanceRepository = leaveBalanceRepository;
    }

    @Transactional
    public LeaveRequestResponse applyLeave(
            User employee,
            ApplyLeaveRequest request
    ) {
        if (request.endDate().isBefore(request.startDate())) {
            throw new IllegalArgumentException(
                    "End date cannot be before start date"
            );
        }

        int totalDays = Math.toIntExact(
                ChronoUnit.DAYS.between(
                        request.startDate(),
                        request.endDate()
                ) + 1
        );

        boolean overlapping = leaveRequestRepository
                .existsByEmployee_IdAndStatusInAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
                        employee.getId(),
                        List.of(LeaveStatus.PENDING, LeaveStatus.APPROVED),
                        request.endDate(),
                        request.startDate()
                );

        if (overlapping) {
            throw new IllegalArgumentException(
                    "You already have a pending or approved leave request for these dates"
            );
        }

        var balance = leaveBalanceRepository
                .findByEmployeeIdAndLeaveType(
                        employee.getId(),
                        request.leaveType()
                )
                .orElseThrow(() -> new IllegalArgumentException(
                        "Leave balance not found"
                ));

        if (balance.getRemainingDays() < totalDays) {
            throw new IllegalArgumentException(
                    "Insufficient leave balance"
            );
        }

        LeaveRequest leaveRequest = new LeaveRequest();
        leaveRequest.setEmployee(employee);
        leaveRequest.setLeaveType(request.leaveType());
        leaveRequest.setStartDate(request.startDate());
        leaveRequest.setEndDate(request.endDate());
        leaveRequest.setTotalDays(totalDays);
        leaveRequest.setReason(request.reason().trim());
        leaveRequest.setStatus(LeaveStatus.PENDING);

        return toResponse(leaveRequestRepository.save(leaveRequest));
    }

    @Transactional(readOnly = true)
    public List<LeaveRequestResponse> getEmployeeLeaveHistory(
            Long employeeId
    ) {
        return leaveRequestRepository
                .findAllByEmployeeIdOrderByCreatedAtDesc(employeeId)
                .stream()
                .map(this::toResponse)
                .toList();
    }


    @Transactional
    public LeaveRequestResponse cancelLeaveRequest(Long requestId, Long employeeId) {

        LeaveRequest request = leaveRequestRepository.findById(requestId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Leave request not found"
                ));

        if (!request.getEmployee().getId().equals(employeeId)) {
            throw new IllegalArgumentException(
                    "You cannot cancel another employee's leave request"
            );
        }

        if (request.getStatus() != LeaveStatus.PENDING) {
            throw new IllegalArgumentException(
                    "Only pending leave requests can be cancelled"
            );
        }

        request.setStatus(LeaveStatus.CANCELLED);

        return toResponse(leaveRequestRepository.save(request));
    }

    private LeaveRequestResponse toResponse(LeaveRequest request) {
        return new LeaveRequestResponse(
                request.getId(),
                request.getEmployee().getId(),
                        request.getEmployee().getFullName(),
                        request.getEmployee().getEmail(),
                        request.getLeaveType(),
                request.getStartDate(),
                request.getEndDate(),
                request.getTotalDays(),
                request.getReason(),
                request.getStatus(),
                request.getRejectionReason(),
                request.getCreatedAt()
        );
    }
}
