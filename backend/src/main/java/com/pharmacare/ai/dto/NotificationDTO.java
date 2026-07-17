package com.pharmacare.ai.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NotificationDTO {
    private Long id;
    private Long userId;
    private String userEmail;
    private String title;
    private String message;
    private String type;
    private boolean isRead;
    private String createdAt;
}
