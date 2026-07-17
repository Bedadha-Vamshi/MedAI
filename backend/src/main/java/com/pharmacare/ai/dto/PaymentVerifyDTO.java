package com.pharmacare.ai.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class PaymentVerifyDTO {
    @NotNull
    private Long orderId;

    @NotBlank
    private String transactionId;

    @NotBlank
    private String gatewayName; // STRIPE | RAZORPAY

    @NotBlank
    private String status; // SUCCESS | FAILURE
}
