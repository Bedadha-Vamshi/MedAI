package com.pharmacare.ai.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.DecimalMin;
import lombok.*;
import java.math.BigDecimal;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class CouponValidateDTO {
    @NotBlank
    private String couponCode;

    @NotNull @DecimalMin("0.00")
    private BigDecimal orderAmount;
}
