package com.pharmacare.ai.service;

import com.pharmacare.ai.dto.InventoryDTO;
import com.pharmacare.ai.dto.InventoryUpdateDTO;
import com.pharmacare.ai.entity.Medicine;
import com.pharmacare.ai.exception.BadRequestException;
import com.pharmacare.ai.exception.ResourceNotFoundException;
import com.pharmacare.ai.repository.MedicineRepository;
import com.pharmacare.ai.repository.OrderItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class InventoryServiceImpl implements InventoryService {

    private final MedicineRepository medicineRepository;
    private final OrderItemRepository orderItemRepository;
    private final AuditLogService auditLogService;
    private final NotificationService notificationService;

    @Override
    @Transactional(readOnly = true)
    public List<InventoryDTO> getAllInventory() {
        return medicineRepository.findAll().stream()
                .map(this::toInventoryDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public InventoryDTO adjustStock(String adminEmail, InventoryUpdateDTO dto) {
        Medicine medicine = medicineRepository.findById(dto.getMedicineId())
                .orElseThrow(() -> new ResourceNotFoundException("Medicine not found: " + dto.getMedicineId()));

        String action = dto.getAction().toUpperCase();
        int oldStock = medicine.getStock();

        switch (action) {
            case "INCREASE":
                if (dto.getQuantity() == null || dto.getQuantity() <= 0) throw new BadRequestException("Quantity must be positive for INCREASE.");
                medicine.setStock(oldStock + dto.getQuantity());
                break;
            case "DECREASE":
                if (dto.getQuantity() == null || dto.getQuantity() <= 0) throw new BadRequestException("Quantity must be positive for DECREASE.");
                if (oldStock < dto.getQuantity()) throw new BadRequestException("Cannot decrease below zero.");
                medicine.setStock(oldStock - dto.getQuantity());
                break;
            case "ADJUST":
                if (dto.getQuantity() == null || dto.getQuantity() < 0) throw new BadRequestException("Quantity must be non-negative for ADJUST.");
                medicine.setStock(dto.getQuantity());
                break;
            case "MARK_OUT_OF_STOCK":
                medicine.setStock(0);
                break;
            case "RESTOCK":
                if (dto.getQuantity() == null || dto.getQuantity() <= 0) throw new BadRequestException("Quantity must be positive for RESTOCK.");
                medicine.setStock(dto.getQuantity());
                break;
            default:
                throw new BadRequestException("Invalid action: " + action);
        }

        Medicine saved = medicineRepository.save(medicine);

        auditLogService.log(adminEmail, "INVENTORY_" + action, "INVENTORY",
                "Stock for '" + medicine.getMedicineName() + "' changed from " + oldStock + " to " + saved.getStock());

        // Generate alerts
        if (saved.getStock() == 0) {
            notificationService.sendNotificationToAdminsAndManagers(
                    "Out of Stock: " + saved.getMedicineName(),
                    saved.getMedicineName() + " is now out of stock.",
                    "OUT_OF_STOCK");
        } else if (saved.getStock() < saved.getMinStock()) {
            notificationService.sendNotificationToAdminsAndManagers(
                    "Low Stock Alert: " + saved.getMedicineName(),
                    saved.getMedicineName() + " stock (" + saved.getStock() + ") is below minimum (" + saved.getMinStock() + ").",
                    "LOW_STOCK");
        }

        return toInventoryDTO(saved);
    }

    @Override
    @Transactional
    public List<InventoryDTO> bulkUpdate(String adminEmail, List<InventoryUpdateDTO> updates) {
        List<InventoryDTO> results = new ArrayList<>();
        for (InventoryUpdateDTO dto : updates) {
            results.add(adjustStock(adminEmail, dto));
        }
        return results;
    }

    private InventoryDTO toInventoryDTO(Medicine m) {
        Integer reserved = orderItemRepository.countReservedStockByMedicineId(m.getId());
        int available = m.getStock();
        int current = available + (reserved != null ? reserved : 0);

        String stockStatus = "IN_STOCK";
        if (available == 0) stockStatus = "OUT_OF_STOCK";
        else if (available < m.getMinStock()) stockStatus = "LOW_STOCK";

        return InventoryDTO.builder()
                .id(m.getId())
                .medicineName(m.getMedicineName())
                .genericName(m.getGenericName())
                .categoryName(m.getCategory() != null ? m.getCategory().getName() : null)
                .currentStock(current)
                .reservedStock(reserved != null ? reserved : 0)
                .availableStock(available)
                .minStock(m.getMinStock())
                .expiryDate(m.getExpiryDate() != null ? m.getExpiryDate().toString() : null)
                .status(m.getStatus())
                .stockStatus(stockStatus)
                .build();
    }
}
