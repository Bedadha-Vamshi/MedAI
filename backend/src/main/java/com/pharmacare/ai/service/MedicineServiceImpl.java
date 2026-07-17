package com.pharmacare.ai.service;

import com.pharmacare.ai.dto.MedicineRequestDTO;
import com.pharmacare.ai.dto.MedicineResponseDTO;
import com.pharmacare.ai.entity.Category;
import com.pharmacare.ai.entity.Medicine;
import com.pharmacare.ai.exception.ResourceNotFoundException;
import com.pharmacare.ai.mapper.MedicineMapper;
import com.pharmacare.ai.repository.CategoryRepository;
import com.pharmacare.ai.repository.MedicineRepository;
import com.pharmacare.ai.service.FileStorageService;
import com.pharmacare.ai.util.MedicineSpecification;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class MedicineServiceImpl implements MedicineService {

    private final MedicineRepository medicineRepository;
    private final CategoryRepository categoryRepository;
    private final MedicineMapper medicineMapper;
    private final FileStorageService fileStorageService;

    @Override
    @Transactional
    public MedicineResponseDTO createMedicine(MedicineRequestDTO dto) {
        Category category = categoryRepository.findById(dto.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + dto.getCategoryId()));

        Medicine medicine = medicineMapper.toEntity(dto, category);
        return medicineMapper.toDto(medicineRepository.save(medicine));
    }

    @Override
    @Transactional(readOnly = true)
    public MedicineResponseDTO getMedicineById(Long id) {
        Medicine medicine = medicineRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Medicine not found with id: " + id));
        return medicineMapper.toDto(medicine);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<MedicineResponseDTO> getAllMedicines(Pageable pageable) {
        return medicineRepository.findAll(pageable).map(medicineMapper::toDto);
    }

    @Override
    @Transactional
    public MedicineResponseDTO updateMedicine(Long id, MedicineRequestDTO dto) {
        Medicine existing = medicineRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Medicine not found with id: " + id));

        Category category = categoryRepository.findById(dto.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + dto.getCategoryId()));

        // Update all fields
        existing.setMedicineName(dto.getMedicineName());
        existing.setGenericName(dto.getGenericName());
        existing.setDescription(dto.getDescription());
        existing.setManufacturer(dto.getManufacturer());
        existing.setCategory(category);
        existing.setPrice(dto.getPrice());
        existing.setDiscount(dto.getDiscount() != null ? dto.getDiscount() : BigDecimal.ZERO);
        existing.setStock(dto.getStock() != null ? dto.getStock() : existing.getStock());
        existing.setDosage(dto.getDosage());
        existing.setExpiryDate(dto.getExpiryDate() != null ? LocalDate.parse(dto.getExpiryDate()) : existing.getExpiryDate());
        existing.setPrescriptionRequired(dto.getPrescriptionRequired() != null ? dto.getPrescriptionRequired() : existing.getPrescriptionRequired());

        // Only update imageUrl if a new one is provided
        if (dto.getImageUrl() != null && !dto.getImageUrl().isBlank()) {
            // Delete old image if replaced
            if (existing.getImageUrl() != null && !existing.getImageUrl().equals(dto.getImageUrl())) {
                fileStorageService.deleteFile(existing.getImageUrl());
            }
            existing.setImageUrl(dto.getImageUrl());
        }

        if (dto.getStatus() != null) existing.setStatus(dto.getStatus());

        return medicineMapper.toDto(medicineRepository.save(existing));
    }

    @Override
    @Transactional
    public void deleteMedicine(Long id) {
        Medicine medicine = medicineRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Medicine not found with id: " + id));
        // Soft-delete: mark as INACTIVE
        medicine.setStatus("INACTIVE");
        medicineRepository.save(medicine);
    }

    @Override
    public String uploadImage(MultipartFile file) {
        return fileStorageService.storeFile(file);
    }

    @Override
    public Page<MedicineResponseDTO> searchAndFilter(
            String keyword,
            Long categoryId,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            Boolean prescriptionRequired,
            Boolean inStock,
            String status,
            Pageable pageable
    ) {
        Specification<Medicine> spec = MedicineSpecification.buildFilter(
                keyword, categoryId, minPrice, maxPrice, prescriptionRequired, inStock, status
        );
        return medicineRepository.findAll(spec, pageable).map(medicineMapper::toDto);
    }

    @Override
    @Transactional(readOnly = true)
    public List<MedicineResponseDTO> getFeaturedMedicines() {
        return medicineRepository.findTop8ByStatusOrderByCreatedAtDesc("ACTIVE")
                .stream()
                .map(medicineMapper::toDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<MedicineResponseDTO> getRelatedMedicines(Long medicineId, Long categoryId) {
        Pageable pageable = PageRequest.of(0, 4);
        return medicineRepository.findByCategoryIdAndIdNot(categoryId, medicineId, pageable)
                .stream()
                .map(medicineMapper::toDto)
                .collect(Collectors.toList());
    }
}
