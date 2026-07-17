package com.pharmacare.ai.dto;

import lombok.*;
import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CartDTO {
    private Long id;
    private Long userId;
    private List<CartItemDTO> items;
    private BigDecimal subtotal; // Calculated on the fly from items
    private BigDecimal totalDiscount; // Calculated on the fly based on medicine discounts
    private BigDecimal deliveryCharge; // Fixed or conditional
    private BigDecimal grandTotal; // subtotal - totalDiscount + deliveryCharge
}
