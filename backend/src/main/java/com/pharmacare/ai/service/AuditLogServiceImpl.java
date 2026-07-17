package com.pharmacare.ai.service;

import com.pharmacare.ai.dto.AuditLogDTO;
import com.pharmacare.ai.entity.AuditLog;
import com.pharmacare.ai.entity.User;
import com.pharmacare.ai.mapper.AuditLogMapper;
import com.pharmacare.ai.repository.AuditLogRepository;
import com.pharmacare.ai.repository.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;

@Service
@RequiredArgsConstructor
public class AuditLogServiceImpl implements AuditLogService {

    private final AuditLogRepository auditLogRepository;
    private final UserRepository userRepository;
    private final AuditLogMapper auditLogMapper;

    @Autowired(required = false)
    private HttpServletRequest request;

    @Override
    @Transactional
    public void log(String email, String action, String module, String description) {
        String ipAddress = getClientIp();
        logWithIp(email, action, module, description, ipAddress);
    }

    @Override
    @Transactional
    public void logWithIp(String email, String action, String module, String description, String ipAddress) {
        User user = null;
        if (email != null && !email.trim().isEmpty()) {
            user = userRepository.findByEmail(email).orElse(null);
        }

        AuditLog auditLog = AuditLog.builder()
                .user(user)
                .action(action)
                .module(module)
                .description(description)
                .ipAddress(ipAddress)
                .build();

        auditLogRepository.save(auditLog);
    }

    @Override
    public Page<AuditLogDTO> getAuditLogs(String searchTerm, String module, String startDateStr, String endDateStr, Pageable pageable) {
        LocalDateTime startDate = null;
        LocalDateTime endDate = null;
        DateTimeFormatter formatter = DateTimeFormatter.ISO_LOCAL_DATE;

        try {
            if (startDateStr != null && !startDateStr.trim().isEmpty()) {
                startDate = LocalDate.parse(startDateStr, formatter).atStartOfDay();
            }
            if (endDateStr != null && !endDateStr.trim().isEmpty()) {
                endDate = LocalDate.parse(endDateStr, formatter).atTime(LocalTime.MAX);
            }
        } catch (Exception e) {
            // Ignore format issues or fall back
        }

        return auditLogRepository.searchAuditLogs(searchTerm, module, startDate, endDate, pageable)
                .map(auditLogMapper::toDto);
    }

    private String getClientIp() {
        if (request == null) {
            return "127.0.0.1";
        }
        String xHeader = request.getHeader("X-Forwarded-For");
        if (xHeader != null && !xHeader.trim().isEmpty()) {
            return xHeader.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
