package com.pharmacare.ai.service;

import com.pharmacare.ai.dto.MedicineRequestDTO;
import com.pharmacare.ai.dto.MedicineResponseDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.web.multipart.MultipartFile;
import java.math.BigDecimal;
import java.util.List;

public interface MedicineService {
    MedicineResponseDTO createMedicine(MedicineRequestDTO dto);
    MedicineResponseDTO getMedicineById(Long id);
    Page<MedicineResponseDTO> getAllMedicines(Pageable pageable);
    MedicineResponseDTO updateMedicine(Long id, MedicineRequestDTO dto);
    void deleteMedicine(Long id);
    String uploadImage(MultipartFile file);
    Page<MedicineResponseDTO> searchAndFilter(
            String keyword,
            Long categoryId,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            Boolean prescriptionRequired,
            Boolean inStock,
            String status,
            Pageable pageable
    );
    List<MedicineResponseDTO> getFeaturedMedicines();
    List<MedicineResponseDTO> getRelatedMedicines(Long medicineId, Long categoryId);
}
