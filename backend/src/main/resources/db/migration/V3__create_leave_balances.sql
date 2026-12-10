CREATE TABLE leave_balances (
    id BIGSERIAL PRIMARY KEY,
    employee_id BIGINT NOT NULL,
    leave_type VARCHAR(20) NOT NULL,
    allocated_days INTEGER NOT NULL DEFAULT 12,
    used_days INTEGER NOT NULL DEFAULT 0,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_leave_balance_employee
        FOREIGN KEY (employee_id)
        REFERENCES app_users(id)
        ON DELETE CASCADE,

    CONSTRAINT uq_employee_leave_type
        UNIQUE (employee_id, leave_type),

    CONSTRAINT chk_leave_balance_type
        CHECK (leave_type IN ('CASUAL', 'SICK', 'EARNED')),

    CONSTRAINT chk_leave_allocated_days
        CHECK (allocated_days >= 0),

    CONSTRAINT chk_leave_used_days
        CHECK (used_days >= 0 AND used_days <= allocated_days)
);

CREATE INDEX idx_leave_balances_employee
    ON leave_balances(employee_id);
