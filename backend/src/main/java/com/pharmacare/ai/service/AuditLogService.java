package com.pharmacare.ai.service;

import com.pharmacare.ai.dto.AuditLogDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface AuditLogService {
    void log(String email, String action, String module, String description);
    void logWithIp(String email, String action, String module, String description, String ipAddress);
    Page<AuditLogDTO> getAuditLogs(String searchTerm, String module, String startDateStr, String endDateStr, Pageable pageable);
}
