package com.pharmacare.ai.controller;

import com.pharmacare.ai.dto.MedicineRequestDTO;
import com.pharmacare.ai.dto.MedicineResponseDTO;
import com.pharmacare.ai.service.MedicineService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/medicines")
@RequiredArgsConstructor
public class MedicineController {

    private final MedicineService medicineService;

    // ─── READ ENDPOINTS (All authenticated users) ─────────────────────────────

    @GetMapping
    public ResponseEntity<Page<MedicineResponseDTO>> getAllMedicines(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir
    ) {
        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        return ResponseEntity.ok(medicineService.getAllMedicines(pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<MedicineResponseDTO> getMedicineById(@PathVariable Long id) {
        return ResponseEntity.ok(medicineService.getMedicineById(id));
    }

    @GetMapping("/featured")
    public ResponseEntity<List<MedicineResponseDTO>> getFeaturedMedicines() {
        return ResponseEntity.ok(medicineService.getFeaturedMedicines());
    }

    @GetMapping("/{id}/related")
    public ResponseEntity<List<MedicineResponseDTO>> getRelatedMedicines(
            @PathVariable Long id,
            @RequestParam Long categoryId
    ) {
        return ResponseEntity.ok(medicineService.getRelatedMedicines(id, categoryId));
    }

    /**
     * Unified search + filter + sort + paginate endpoint.
     * Supports: keyword, categoryId, minPrice, maxPrice, prescriptionRequired, inStock
     */
    @GetMapping("/search")
    public ResponseEntity<Page<MedicineResponseDTO>> searchAndFilter(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) Boolean prescriptionRequired,
            @RequestParam(required = false) Boolean inStock,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir
    ) {
        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        return ResponseEntity.ok(medicineService.searchAndFilter(
                keyword, categoryId, minPrice, maxPrice, prescriptionRequired, inStock, status, pageable
        ));
    }

    // ─── WRITE ENDPOINTS (ADMIN only) ──────────────────────────────────────────

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<MedicineResponseDTO> createMedicine(@Valid @RequestBody MedicineRequestDTO dto) {
        return new ResponseEntity<>(medicineService.createMedicine(dto), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<MedicineResponseDTO> updateMedicine(
            @PathVariable Long id,
            @Valid @RequestBody MedicineRequestDTO dto
    ) {
        return ResponseEntity.ok(medicineService.updateMedicine(id, dto));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> deleteMedicine(@PathVariable Long id) {
        medicineService.deleteMedicine(id);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Medicine deactivated successfully.");
        return ResponseEntity.ok(response);
    }

    /**
     * Image upload endpoint. Returns the relative URL of the uploaded image.
     * ADMIN only.
     */
    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> uploadImage(@RequestParam("file") MultipartFile file) {
        String imageUrl = medicineService.uploadImage(file);
        Map<String, String> response = new HashMap<>();
        response.put("imageUrl", imageUrl);
        response.put("message", "Image uploaded successfully.");
        return ResponseEntity.ok(response);
    }
}
