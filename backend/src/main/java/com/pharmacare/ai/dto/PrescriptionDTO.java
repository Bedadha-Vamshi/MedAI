package com.pharmacare.ai.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PrescriptionDTO {
    private Long id;
    private Long userId;
    private String userFullName;
    private Long orderId;
    private String orderNumber;
    private String fileName;
    private String fileUrl;
    private String fileType;
    private String status;
    private String remarks;
    private String uploadedAt;
    private String verifiedAt;
    private String verifiedByName;
}
