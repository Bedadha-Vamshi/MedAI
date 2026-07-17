package com.pharmacare.ai.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class CouponRequestDTO {
    @NotBlank @Size(min = 3, max = 30)
    private String couponCode;

    @Size(max = 300)
    private String description;

    @NotBlank
    private String discountType; // PERCENTAGE | FLAT

    @NotNull @DecimalMin("0.01")
    private BigDecimal discountValue;

    @DecimalMin("0.00")
    private BigDecimal minimumOrderAmount;

    @DecimalMin("0.00")
    private BigDecimal maximumDiscount;

    private LocalDateTime startDate;
    private LocalDateTime expiryDate;
    private Integer usageLimit;
    private String status;
}
