package com.leaveease.balance.controller;

import com.leaveease.balance.dto.LeaveBalanceResponse;
import com.leaveease.balance.service.LeaveBalanceService;
import com.leaveease.user.entity.User;
import com.leaveease.user.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/v1/balances")
public class LeaveBalanceController {

    private final LeaveBalanceService leaveBalanceService;
    private final UserRepository userRepository;

    public LeaveBalanceController(
            LeaveBalanceService leaveBalanceService,
            UserRepository userRepository
    ) {
        this.leaveBalanceService = leaveBalanceService;
        this.userRepository = userRepository;
    }

    @GetMapping("/me")
    public List<LeaveBalanceResponse> getMyBalances(
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        User employee = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Employee not found"
                ));

        return leaveBalanceService.getBalancesForEmployee(employee.getId());
    }
}
