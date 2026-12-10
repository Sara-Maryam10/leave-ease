package com.leaveease.balance.repository;

import com.leaveease.balance.entity.LeaveBalance;
import com.leaveease.leave.entity.LeaveType;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface LeaveBalanceRepository extends JpaRepository<LeaveBalance, Long> {

    List<LeaveBalance> findAllByEmployeeId(Long employeeId);

    Optional<LeaveBalance> findByEmployeeIdAndLeaveType(
            Long employeeId,
            LeaveType leaveType
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT balance FROM LeaveBalance balance
            WHERE balance.employee.id = :employeeId
            AND balance.leaveType = :leaveType
            """)
    Optional<LeaveBalance> findByEmployeeIdAndLeaveTypeForUpdate(
            @Param("employeeId") Long employeeId,
            @Param("leaveType") LeaveType leaveType
    );
}
