package com.pharmacare.ai.dto;

import jakarta.validation.constraints.NotNull;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InventoryUpdateDTO {
    
    @NotNull(message = "Medicine ID is required")
    private Long medicineId;
    
    private Integer quantity; // can be null for MARK_OUT_OF_STOCK
    
    @NotNull(message = "Action is required")
    private String action; // e.g. "INCREASE", "DECREASE", "ADJUST", "MARK_OUT_OF_STOCK", "RESTOCK"
}
