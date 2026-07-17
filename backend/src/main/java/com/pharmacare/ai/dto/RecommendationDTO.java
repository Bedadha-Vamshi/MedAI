package com.pharmacare.ai.dto;

import lombok.*;
import java.math.BigDecimal;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class RecommendationDTO {
    private Long id;
    private String medicineName;
    private String genericName;
    private String manufacturer;
    private String categoryName;
    private BigDecimal price;
    private BigDecimal discount;
    private BigDecimal discountedPrice;
    private Integer stock;
    private String imageUrl;
    private String reason; // "Similar Category", "Top Seller", "Based on Wishlist", etc.
}
