package com.pharmacare.ai.dto;

import lombok.*;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InventoryDTO {
    private Long id;
    private String medicineName;
    private String genericName;
    private String categoryName;
    private Integer currentStock;  // Physical warehouse stock (available + reserved)
    private Integer reservedStock; // Reserved for pending orders
    private Integer availableStock; // Available for new orders (database stock)
    private Integer minStock;
    private String expiryDate;
    private String status;         // "ACTIVE" or "INACTIVE"
    private String stockStatus;    // "IN_STOCK", "LOW_STOCK", "OUT_OF_STOCK"
}
