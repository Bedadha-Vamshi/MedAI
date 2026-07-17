package com.pharmacare.ai.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuditLogDTO {
    private Long id;
    private Long userId;
    private String userEmail;
    private String userFullName;
    private String action;
    private String module;
    private String description;
    private String ipAddress;
    private String createdAt;
}
