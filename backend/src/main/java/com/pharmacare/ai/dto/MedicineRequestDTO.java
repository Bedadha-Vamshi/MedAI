package com.pharmacare.ai.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import java.math.BigDecimal;

/**
 * DTO for creating or updating a medicine. Contains validation annotations.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MedicineRequestDTO {

    @NotBlank(message = "Medicine name is required")
    @Size(max = 200, message = "Medicine name must not exceed 200 characters")
    private String medicineName;

    @Size(max = 200, message = "Generic name must not exceed 200 characters")
    private String genericName;

    @NotBlank(message = "Description is required")
    private String description;

    @NotBlank(message = "Manufacturer is required")
    @Size(max = 200, message = "Manufacturer must not exceed 200 characters")
    private String manufacturer;

    @NotNull(message = "Category is required")
    private Long categoryId;

    @NotNull(message = "Price is required")
    @DecimalMin(value = "0.01", message = "Price must be greater than 0")
    private BigDecimal price;

    @DecimalMin(value = "0.00", message = "Discount cannot be negative")
    @DecimalMax(value = "100.00", message = "Discount cannot exceed 100%")
    private BigDecimal discount;

    @Min(value = 0, message = "Stock cannot be negative")
    private Integer stock;

    @Size(max = 100, message = "Dosage must not exceed 100 characters")
    private String dosage;

    private String expiryDate; // ISO date string (YYYY-MM-DD)

    private Boolean prescriptionRequired;

    private String imageUrl; // Set by file upload endpoint

    private String status;
}
