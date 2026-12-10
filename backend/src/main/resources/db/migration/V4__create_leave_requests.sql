CREATE TABLE leave_requests (
    id BIGSERIAL PRIMARY KEY,
    employee_id BIGINT NOT NULL,
    reviewed_by BIGINT,
    leave_type VARCHAR(20) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    total_days INTEGER NOT NULL,
    reason TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    rejection_reason TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_leave_request_employee
        FOREIGN KEY (employee_id)
        REFERENCES app_users(id),

    CONSTRAINT fk_leave_request_reviewer
        FOREIGN KEY (reviewed_by)
        REFERENCES app_users(id),

    CONSTRAINT chk_leave_request_type
        CHECK (leave_type IN ('CASUAL', 'SICK', 'EARNED')),

    CONSTRAINT chk_leave_request_status
        CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED')),

    CONSTRAINT chk_leave_request_dates
        CHECK (end_date >= start_date),

    CONSTRAINT chk_leave_request_total_days
        CHECK (total_days > 0),

    CONSTRAINT chk_rejection_reason
        CHECK (status <> 'REJECTED' OR rejection_reason IS NOT NULL)
);

CREATE INDEX idx_leave_requests_employee
    ON leave_requests(employee_id);

CREATE INDEX idx_leave_requests_status
    ON leave_requests(status);

CREATE INDEX idx_leave_requests_dates
    ON leave_requests(start_date, end_date);
