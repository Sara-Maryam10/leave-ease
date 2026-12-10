package com.leaveease.leave.service;

import com.leaveease.balance.entity.LeaveBalance;
import com.leaveease.balance.repository.LeaveBalanceRepository;
import com.leaveease.leave.dto.LeaveRequestResponse;
import com.leaveease.leave.entity.LeaveRequest;
import com.leaveease.leave.entity.LeaveStatus;
import com.leaveease.leave.repository.LeaveRequestRepository;
import com.leaveease.user.entity.User;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminLeaveService {

    private final LeaveRequestRepository leaveRequestRepository;
    private final LeaveBalanceRepository leaveBalanceRepository;

    public AdminLeaveService(
            LeaveRequestRepository leaveRequestRepository,
            LeaveBalanceRepository leaveBalanceRepository
    ) {
        this.leaveRequestRepository = leaveRequestRepository;
        this.leaveBalanceRepository = leaveBalanceRepository;
    }

    @Transactional
    public LeaveRequestResponse approveLeave(Long requestId, User admin) {

        LeaveRequest request = getPendingRequestForUpdate(requestId);

        LeaveBalance balance = leaveBalanceRepository
                .findByEmployeeIdAndLeaveTypeForUpdate(
                        request.getEmployee().getId(),
                        request.getLeaveType()
                )
                .orElseThrow(() ->
                        new IllegalArgumentException("Leave balance not found"));

        if (balance.getRemainingDays() < request.getTotalDays()) {
            throw new IllegalArgumentException(
                    "Insufficient leave balance to approve this request"
            );
        }

        balance.setUsedDays(
                balance.getUsedDays() + request.getTotalDays()
        );

        request.setStatus(LeaveStatus.APPROVED);
        request.setReviewedBy(admin);
        request.setRejectionReason(null);

        leaveBalanceRepository.save(balance);

        return toResponse(leaveRequestRepository.save(request));
    }

    @Transactional
    public LeaveRequestResponse rejectLeave(
            Long requestId,
            String rejectionReason,
            User admin
    ) {
        LeaveRequest request = getPendingRequestForUpdate(requestId);

        request.setStatus(LeaveStatus.REJECTED);
        request.setReviewedBy(admin);
        request.setRejectionReason(rejectionReason.trim());

        return toResponse(leaveRequestRepository.save(request));
    }

    private LeaveRequest getPendingRequestForUpdate(Long requestId) {

        LeaveRequest request = leaveRequestRepository
                .findByIdForUpdate(requestId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Leave request not found"));

        if (request.getStatus() != LeaveStatus.PENDING) {
            throw new IllegalArgumentException(
                    "Only pending leave requests can be reviewed"
            );
        }

        return request;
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
