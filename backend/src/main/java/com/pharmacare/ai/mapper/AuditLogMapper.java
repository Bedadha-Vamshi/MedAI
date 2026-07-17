package com.pharmacare.ai.mapper;

import com.pharmacare.ai.dto.AuditLogDTO;
import com.pharmacare.ai.entity.AuditLog;
import org.springframework.stereotype.Component;

@Component
public class AuditLogMapper {

    public AuditLogDTO toDto(AuditLog auditLog) {
        if (auditLog == null) {
            return null;
        }

        String fullName = null;
        if (auditLog.getUser() != null) {
            fullName = auditLog.getUser().getFirstName() + " " + auditLog.getUser().getLastName();
        }

        return AuditLogDTO.builder()
                .id(auditLog.getId())
                .userId(auditLog.getUser() != null ? auditLog.getUser().getId() : null)
                .userEmail(auditLog.getUser() != null ? auditLog.getUser().getEmail() : null)
                .userFullName(fullName)
                .action(auditLog.getAction())
                .module(auditLog.getModule())
                .description(auditLog.getDescription())
                .ipAddress(auditLog.getIpAddress())
                .createdAt(auditLog.getCreatedAt() != null ? auditLog.getCreatedAt().toString() : null)
                .build();
    }
}
