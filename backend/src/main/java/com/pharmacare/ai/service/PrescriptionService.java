package com.pharmacare.ai.service;

import com.pharmacare.ai.dto.PrescriptionDTO;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

public interface PrescriptionService {
    PrescriptionDTO uploadPrescription(String email, MultipartFile file, Long orderId);
    PrescriptionDTO getPrescription(String email, Long id);
    List<PrescriptionDTO> getUserPrescriptions(String email);
    List<PrescriptionDTO> getAllPrescriptions(String email);
    PrescriptionDTO approvePrescription(String adminEmail, Long id, String remarks);
    PrescriptionDTO rejectPrescription(String adminEmail, Long id, String remarks);
    void deletePrescription(String email, Long id);
}
