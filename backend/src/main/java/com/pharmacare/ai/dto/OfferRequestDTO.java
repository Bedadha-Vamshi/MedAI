package com.pharmacare.ai.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class OfferRequestDTO {
    @NotBlank @Size(max = 200)
    private String title;

    private String description;

    @DecimalMin("0.00") @DecimalMax("100.00")
    private BigDecimal discountPercentage;

    private String bannerImage;
    private LocalDateTime startDate;
    private LocalDateTime endDate;

    @NotBlank
    private String status;
}
