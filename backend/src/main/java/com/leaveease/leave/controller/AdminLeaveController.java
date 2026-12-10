package com.leaveease.leave.controller;

import com.leaveease.leave.dto.LeaveRequestResponse;
import com.leaveease.leave.dto.RejectLeaveRequest;
import com.leaveease.leave.entity.LeaveStatus;
import com.leaveease.leave.repository.LeaveRequestRepository;
import com.leaveease.leave.service.AdminLeaveService;
import com.leaveease.user.entity.User;
import com.leaveease.user.repository.UserRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/v1/admin/leaves")
@PreAuthorize("hasRole('ADMIN')")
public class AdminLeaveController {

    private final AdminLeaveService adminLeaveService;
    private final LeaveRequestRepository leaveRequestRepository;
    private final UserRepository userRepository;

    public AdminLeaveController(
            AdminLeaveService adminLeaveService,
            LeaveRequestRepository leaveRequestRepository,
            UserRepository userRepository
    ) {
        this.adminLeaveService = adminLeaveService;
        this.leaveRequestRepository = leaveRequestRepository;
        this.userRepository = userRepository;
    }

    @GetMapping("/pending")
    public List<LeaveRequestResponse> getPendingRequests() {
        return leaveRequestRepository
                .findAllByStatusOrderByCreatedAtDesc(LeaveStatus.PENDING)
                .stream()
                .map(request -> new LeaveRequestResponse(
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
                ))
                .toList();
    }

    @PutMapping("/{id}/approve")
    public LeaveRequestResponse approveLeave(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        User admin = getAuthenticatedAdmin(userDetails);
        return adminLeaveService.approveLeave(id, admin);
    }

    @PutMapping("/{id}/reject")
    public LeaveRequestResponse rejectLeave(
            @PathVariable Long id,
            @Valid @RequestBody RejectLeaveRequest request,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        User admin = getAuthenticatedAdmin(userDetails);
        return adminLeaveService.rejectLeave(id, request.reason(), admin);
    }

    private User getAuthenticatedAdmin(UserDetails userDetails) {
        return userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Admin not found"
                ));
    }
}
