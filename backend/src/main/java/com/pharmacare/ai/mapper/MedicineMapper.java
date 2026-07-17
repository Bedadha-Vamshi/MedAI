package com.pharmacare.ai.mapper;

import com.pharmacare.ai.dto.MedicineRequestDTO;
import com.pharmacare.ai.dto.MedicineResponseDTO;
import com.pharmacare.ai.entity.Category;
import com.pharmacare.ai.entity.Medicine;
import org.springframework.stereotype.Component;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;

@Component
public class MedicineMapper {

    public MedicineResponseDTO toDto(Medicine medicine) {
        if (medicine == null) return null;

        // Calculate discounted price
        BigDecimal discountedPrice = medicine.getPrice();
        if (medicine.getDiscount() != null && medicine.getDiscount().compareTo(BigDecimal.ZERO) > 0) {
            BigDecimal discountAmount = medicine.getPrice()
                    .multiply(medicine.getDiscount())
                    .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
            discountedPrice = medicine.getPrice().subtract(discountAmount).setScale(2, RoundingMode.HALF_UP);
        }

        return MedicineResponseDTO.builder()
                .id(medicine.getId())
                .medicineName(medicine.getMedicineName())
                .genericName(medicine.getGenericName())
                .description(medicine.getDescription())
                .manufacturer(medicine.getManufacturer())
                .categoryId(medicine.getCategory() != null ? medicine.getCategory().getId() : null)
                .categoryName(medicine.getCategory() != null ? medicine.getCategory().getName() : null)
                .price(medicine.getPrice())
                .discount(medicine.getDiscount() != null ? medicine.getDiscount() : BigDecimal.ZERO)
                .discountedPrice(discountedPrice)
                .stock(medicine.getStock())
                .dosage(medicine.getDosage())
                .expiryDate(medicine.getExpiryDate() != null ? medicine.getExpiryDate().toString() : null)
                .prescriptionRequired(medicine.getPrescriptionRequired())
                .imageUrl(medicine.getImageUrl())
                .status(medicine.getStatus())
                .createdAt(medicine.getCreatedAt() != null ? medicine.getCreatedAt().toString() : null)
                .updatedAt(medicine.getUpdatedAt() != null ? medicine.getUpdatedAt().toString() : null)
                .build();
    }

    public Medicine toEntity(MedicineRequestDTO dto, Category category) {
        if (dto == null) return null;
        return Medicine.builder()
                .medicineName(dto.getMedicineName())
                .genericName(dto.getGenericName())
                .description(dto.getDescription())
                .manufacturer(dto.getManufacturer())
                .category(category)
                .price(dto.getPrice())
                .discount(dto.getDiscount() != null ? dto.getDiscount() : BigDecimal.ZERO)
                .stock(dto.getStock() != null ? dto.getStock() : 0)
                .dosage(dto.getDosage())
                .expiryDate(dto.getExpiryDate() != null ? LocalDate.parse(dto.getExpiryDate()) : null)
                .prescriptionRequired(dto.getPrescriptionRequired() != null ? dto.getPrescriptionRequired() : false)
                .imageUrl(dto.getImageUrl())
                .status(dto.getStatus() != null ? dto.getStatus() : "ACTIVE")
                .build();
    }
}
