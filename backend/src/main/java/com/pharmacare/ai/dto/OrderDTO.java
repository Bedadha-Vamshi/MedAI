package com.pharmacare.ai.dto;

import lombok.*;
import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderDTO {
    private Long id;
    private String orderNumber;
    private Long userId;
    private BigDecimal totalAmount;
    private BigDecimal discount;
    private BigDecimal deliveryCharge;
    private BigDecimal finalAmount;
    private String paymentMethod;
    private String paymentStatus;
    private String orderStatus;
    private String shippingAddress;
    private String phoneNumber;
    private String createdAt;
    private List<OrderItemDTO> orderItems;
    private Long prescriptionId;
    private String prescriptionStatus;
}
