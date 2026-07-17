package com.pharmacare.ai.controller;

import com.pharmacare.ai.dto.PrescriptionDTO;
import com.pharmacare.ai.service.PrescriptionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/prescriptions")
@RequiredArgsConstructor
public class PrescriptionController {

    private final PrescriptionService prescriptionService;

    @PostMapping("/upload")
    public ResponseEntity<PrescriptionDTO> uploadPrescription(
            Authentication authentication,
            @RequestParam("file") MultipartFile file,
            @RequestParam(required = false) Long orderId) {
        return ResponseEntity.ok(prescriptionService.uploadPrescription(authentication.getName(), file, orderId));
    }

    @GetMapping
    public ResponseEntity<List<PrescriptionDTO>> getUserPrescriptions(Authentication authentication) {
        return ResponseEntity.ok(prescriptionService.getUserPrescriptions(authentication.getName()));
    }

    @GetMapping("/all")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<List<PrescriptionDTO>> getAllPrescriptions(Authentication authentication) {
        return ResponseEntity.ok(prescriptionService.getAllPrescriptions(authentication.getName()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<PrescriptionDTO> getPrescription(
            Authentication authentication,
            @PathVariable Long id) {
        return ResponseEntity.ok(prescriptionService.getPrescription(authentication.getName(), id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePrescription(
            Authentication authentication,
            @PathVariable Long id) {
        prescriptionService.deletePrescription(authentication.getName(), id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/approve")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PrescriptionDTO> approvePrescription(
            Authentication authentication,
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> payload) {
        String remarks = payload != null ? payload.get("remarks") : null;
        return ResponseEntity.ok(prescriptionService.approvePrescription(authentication.getName(), id, remarks));
    }

    @PostMapping("/{id}/reject")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PrescriptionDTO> rejectPrescription(
            Authentication authentication,
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> payload) {
        String remarks = payload != null ? payload.get("remarks") : null;
        return ResponseEntity.ok(prescriptionService.rejectPrescription(authentication.getName(), id, remarks));
    }
}
