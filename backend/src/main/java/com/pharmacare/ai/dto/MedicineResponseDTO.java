package com.pharmacare.ai.dto;

import lombok.*;
import java.math.BigDecimal;

/**
 * DTO for returning medicine data to the client. Never exposes internal entity structure.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MedicineResponseDTO {

    private Long id;
    private String medicineName;
    private String genericName;
    private String description;
    private String manufacturer;
    private Long categoryId;
    private String categoryName;
    private BigDecimal price;
    private BigDecimal discount;
    private BigDecimal discountedPrice; // Calculated field
    private Integer stock;
    private String dosage;
    private String expiryDate;
    private Boolean prescriptionRequired;
    private String imageUrl;
    private String status;
    private String createdAt;
    private String updatedAt;
}
