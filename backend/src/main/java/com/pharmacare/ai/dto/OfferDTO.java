package com.pharmacare.ai.dto;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class OfferDTO {
    private Long id;
    private String title;
    private String description;
    private BigDecimal discountPercentage;
    private String bannerImage;
    private LocalDateTime startDate;
    private LocalDateTime endDate;
    private String status;
    private LocalDateTime createdAt;
}
