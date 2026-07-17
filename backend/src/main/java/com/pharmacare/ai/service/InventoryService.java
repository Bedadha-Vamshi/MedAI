package com.pharmacare.ai.service;

import com.pharmacare.ai.dto.InventoryDTO;
import com.pharmacare.ai.dto.InventoryUpdateDTO;
import java.util.List;

public interface InventoryService {
    List<InventoryDTO> getAllInventory();
    InventoryDTO adjustStock(String adminEmail, InventoryUpdateDTO dto);
    List<InventoryDTO> bulkUpdate(String adminEmail, List<InventoryUpdateDTO> updates);
}
