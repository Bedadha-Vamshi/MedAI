package com.pharmacare.ai.dto;

import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class TrackingDTO {
    private Long orderId;
    private String orderNumber;
    private String currentStatus;
    private LocalDateTime estimatedDelivery;
    private List<TrackingStep> timeline;

    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class TrackingStep {
        private String status;
        private String label;
        private String description;
        private LocalDateTime timestamp;
        private boolean completed;
        private boolean current;
    }
}
