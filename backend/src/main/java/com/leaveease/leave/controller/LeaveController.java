package com.leaveease.leave.controller;

import com.leaveease.leave.dto.ApplyLeaveRequest;
import com.leaveease.leave.dto.LeaveRequestResponse;
import com.leaveease.leave.service.LeaveService;
import com.leaveease.user.entity.User;
import com.leaveease.user.repository.UserRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/v1/leaves")
public class LeaveController {

    private final LeaveService leaveService;
    private final UserRepository userRepository;

    public LeaveController(
            LeaveService leaveService,
            UserRepository userRepository
    ) {
        this.leaveService = leaveService;
        this.userRepository = userRepository;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public LeaveRequestResponse applyLeave(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody ApplyLeaveRequest request
    ) {
        User employee = getAuthenticatedEmployee(userDetails);
        return leaveService.applyLeave(employee, request);
    }

    @GetMapping("/me")
    public List<LeaveRequestResponse> getMyLeaveHistory(
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        User employee = getAuthenticatedEmployee(userDetails);
        return leaveService.getEmployeeLeaveHistory(employee.getId());
    }


    @DeleteMapping("/{id}")
    public LeaveRequestResponse cancelLeave(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        User employee = getAuthenticatedEmployee(userDetails);
        return leaveService.cancelLeaveRequest(id, employee.getId());
    }

    private User getAuthenticatedEmployee(UserDetails userDetails) {
        return userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Employee not found"
                ));
    }
}
