package com.pharmacare.ai.dto;

import lombok.*;
import java.time.LocalDateTime;
import java.util.Map;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class ReviewDTO {
    private Long id;
    private Long userId;
    private String userName;
    private Long medicineId;
    private String medicineName;
    private Integer rating;
    private String title;
    private String review;
    private boolean verifiedPurchase;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // Aggregates (for medicine review page)
    private Double averageRating;
    private Long totalReviews;
    private Map<Integer, Long> ratingDistribution; // {5: 10, 4: 5, ...}
}
