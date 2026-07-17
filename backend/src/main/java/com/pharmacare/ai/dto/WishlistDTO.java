package com.pharmacare.ai.dto;

import lombok.*;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WishlistDTO {
    private Long id;
    private Long medicineId;
    private String medicineName;
    private String imageUrl;
    private BigDecimal price;
    private BigDecimal discountedPrice;
    private Integer stockAvailable;
    private String addedAt;
}
