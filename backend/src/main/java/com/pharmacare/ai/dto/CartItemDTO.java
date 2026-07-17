package com.pharmacare.ai.dto;

import lombok.*;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CartItemDTO {
    private Long id;
    private Long medicineId;
    private String medicineName;
    private String imageUrl;
    private BigDecimal originalPrice;
    private BigDecimal discountedPrice;
    private Integer quantity;
    private BigDecimal subtotal; // quantity * discountedPrice
    private Integer stockAvailable;
    private Boolean prescriptionRequired;
}
