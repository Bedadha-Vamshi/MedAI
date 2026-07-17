package com.pharmacare.ai.controller;

import com.pharmacare.ai.dto.InventoryDTO;
import com.pharmacare.ai.dto.InventoryUpdateDTO;
import com.pharmacare.ai.service.InventoryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/admin/inventory")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
public class InventoryController {

    private final InventoryService inventoryService;

    @GetMapping
    public ResponseEntity<List<InventoryDTO>> getAllInventory() {
        return ResponseEntity.ok(inventoryService.getAllInventory());
    }

    @PutMapping("/adjust")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<InventoryDTO> adjustStock(
            Authentication authentication,
            @Valid @RequestBody InventoryUpdateDTO dto) {
        return ResponseEntity.ok(inventoryService.adjustStock(authentication.getName(), dto));
    }

    @PostMapping("/bulk-update")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<InventoryDTO>> bulkUpdate(
            Authentication authentication,
            @Valid @RequestBody List<InventoryUpdateDTO> updates) {
        return ResponseEntity.ok(inventoryService.bulkUpdate(authentication.getName(), updates));
    }
}
