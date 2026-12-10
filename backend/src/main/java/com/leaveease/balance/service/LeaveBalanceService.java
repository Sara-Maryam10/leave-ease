package com.leaveease.balance.service;

import com.leaveease.balance.dto.LeaveBalanceResponse;
import com.leaveease.balance.entity.LeaveBalance;
import com.leaveease.balance.repository.LeaveBalanceRepository;
import com.leaveease.leave.entity.LeaveType;
import com.leaveease.user.entity.User;
import org.springframework.stereotype.Service;
import java.util.List;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;

@Service
public class LeaveBalanceService {

    private final LeaveBalanceRepository leaveBalanceRepository;

    public LeaveBalanceService(
            LeaveBalanceRepository leaveBalanceRepository
    ) {
        this.leaveBalanceRepository = leaveBalanceRepository;
    }

    @Transactional(readOnly = true)
    public List<LeaveBalanceResponse> getBalancesForEmployee(Long employeeId) {
        return leaveBalanceRepository.findAllByEmployeeId(employeeId)
                .stream()
                .map(balance -> new LeaveBalanceResponse(
                        balance.getLeaveType(),
                        balance.getAllocatedDays(),
                        balance.getUsedDays(),
                        balance.getRemainingDays()
                ))
                .toList();
    }

    @Transactional
    public void initializeBalances(User employee) {

        var balances = Arrays.stream(LeaveType.values())
                .map(leaveType -> {
                    LeaveBalance balance = new LeaveBalance();
                    balance.setEmployee(employee);
                    balance.setLeaveType(leaveType);
                    balance.setAllocatedDays(12);
                    balance.setUsedDays(0);
                    return balance;
                })
                .toList();

        leaveBalanceRepository.saveAll(balances);
    }
}
