package com.pharmacare.ai.mapper;

import com.pharmacare.ai.dto.PrescriptionDTO;
import com.pharmacare.ai.entity.Prescription;
import org.springframework.stereotype.Component;

@Component
public class PrescriptionMapper {

    public PrescriptionDTO toDto(Prescription prescription) {
        if (prescription == null) return null;

        return PrescriptionDTO.builder()
                .id(prescription.getId())
                .userId(prescription.getUser() != null ? prescription.getUser().getId() : null)
                .userFullName(prescription.getUser() != null ? prescription.getUser().getFirstName() + " " + prescription.getUser().getLastName() : null)
                .orderId(prescription.getOrder() != null ? prescription.getOrder().getId() : null)
                .orderNumber(prescription.getOrder() != null ? prescription.getOrder().getOrderNumber() : null)
                .fileName(prescription.getFileName())
                .fileUrl(prescription.getFileUrl())
                .fileType(prescription.getFileType())
                .status(prescription.getStatus().name())
                .remarks(prescription.getRemarks())
                .uploadedAt(prescription.getUploadedAt() != null ? prescription.getUploadedAt().toString() : null)
                .verifiedAt(prescription.getVerifiedAt() != null ? prescription.getVerifiedAt().toString() : null)
                .verifiedByName(prescription.getVerifiedBy() != null ? prescription.getVerifiedBy().getFirstName() + " " + prescription.getVerifiedBy().getLastName() : null)
                .build();
    }
}
