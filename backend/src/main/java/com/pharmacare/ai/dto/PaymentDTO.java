package com.pharmacare.ai.dto;

import lombok.*;
import java.math.BigDecimal;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class PaymentDTO {
    private Long id;
    private Long orderId;
    private String orderNumber;
    private BigDecimal amount;
    private String currency;
    private String paymentStatus; // PENDING | COMPLETED | FAILED | REFUNDED
    private String gatewayName; // STRIPE | RAZORPAY
    private String transactionId; // Gateway transaction reference
    private String clientSecret; // For Stripe elements / client Checkout
}
