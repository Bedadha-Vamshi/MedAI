package com.pharmacare.ai.service;

import com.pharmacare.ai.dto.PrescriptionDTO;
import com.pharmacare.ai.entity.Order;
import com.pharmacare.ai.entity.Prescription;
import com.pharmacare.ai.entity.PrescriptionStatus;
import com.pharmacare.ai.entity.User;
import com.pharmacare.ai.exception.BadRequestException;
import com.pharmacare.ai.exception.ResourceNotFoundException;
import com.pharmacare.ai.mapper.PrescriptionMapper;
import com.pharmacare.ai.repository.OrderRepository;
import com.pharmacare.ai.repository.PrescriptionRepository;
import com.pharmacare.ai.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PrescriptionServiceImpl implements PrescriptionService {

    private final PrescriptionRepository prescriptionRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final FileStorageService fileStorageService;
    private final PrescriptionMapper prescriptionMapper;

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    @Override
    @Transactional
    public PrescriptionDTO uploadPrescription(String email, MultipartFile file, Long orderId) {
        User user = getUser(email);
        
        Order order = null;
        if (orderId != null) {
            order = orderRepository.findById(orderId)
                    .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
            if (!order.getUser().getId().equals(user.getId())) {
                throw new BadRequestException("Unauthorized access to order.");
            }
            if (order.getPrescription() != null) {
                // Remove old prescription if replacing
                prescriptionRepository.delete(order.getPrescription());
                order.setPrescription(null);
            }
        }

        String fileUrl = fileStorageService.storePrescription(file);

        Prescription prescription = Prescription.builder()
                .user(user)
                .order(order)
                .fileName(file.getOriginalFilename())
                .fileUrl(fileUrl)
                .fileType(file.getContentType())
                .status(PrescriptionStatus.PENDING)
                .build();

        Prescription saved = prescriptionRepository.save(prescription);

        if (order != null) {
            order.setPrescription(saved);
            order.setOrderStatus("PRESCRIPTION_PENDING");
            orderRepository.save(order);
        }

        return prescriptionMapper.toDto(saved);
    }

    @Override
    public PrescriptionDTO getPrescription(String email, Long id) {
        User user = getUser(email);
        Prescription p = prescriptionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Prescription not found"));

        if (!user.getRole().name().equals("ADMIN") && !user.getRole().name().equals("MANAGER")) {
            if (!p.getUser().getId().equals(user.getId())) {
                throw new BadRequestException("Unauthorized access.");
            }
        }
        return prescriptionMapper.toDto(p);
    }

    @Override
    public List<PrescriptionDTO> getUserPrescriptions(String email) {
        User user = getUser(email);
        return prescriptionRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream().map(prescriptionMapper::toDto).collect(Collectors.toList());
    }

    @Override
    public List<PrescriptionDTO> getAllPrescriptions(String email) {
        User user = getUser(email);
        if (!user.getRole().name().equals("ADMIN") && !user.getRole().name().equals("MANAGER")) {
            throw new BadRequestException("Unauthorized access.");
        }
        return prescriptionRepository.findAllByOrderByCreatedAtDesc()
                .stream().map(prescriptionMapper::toDto).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public PrescriptionDTO approvePrescription(String adminEmail, Long id, String remarks) {
        User admin = getUser(adminEmail);
        if (!admin.getRole().name().equals("ADMIN")) {
            throw new BadRequestException("Only admins can approve prescriptions.");
        }

        Prescription p = prescriptionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Prescription not found"));

        p.setStatus(PrescriptionStatus.APPROVED);
        p.setRemarks(remarks);
        p.setVerifiedAt(LocalDateTime.now());
        p.setVerifiedBy(admin);

        if (p.getOrder() != null) {
            p.getOrder().setOrderStatus("READY_FOR_PACKING");
            orderRepository.save(p.getOrder());
        }

        return prescriptionMapper.toDto(prescriptionRepository.save(p));
    }

    @Override
    @Transactional
    public PrescriptionDTO rejectPrescription(String adminEmail, Long id, String remarks) {
        User admin = getUser(adminEmail);
        if (!admin.getRole().name().equals("ADMIN")) {
            throw new BadRequestException("Only admins can reject prescriptions.");
        }

        Prescription p = prescriptionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Prescription not found"));

        p.setStatus(PrescriptionStatus.REJECTED);
        p.setRemarks(remarks);
        p.setVerifiedAt(LocalDateTime.now());
        p.setVerifiedBy(admin);

        if (p.getOrder() != null) {
            p.getOrder().setOrderStatus("AWAITING_PRESCRIPTION");
            orderRepository.save(p.getOrder());
        }

        return prescriptionMapper.toDto(prescriptionRepository.save(p));
    }

    @Override
    @Transactional
    public void deletePrescription(String email, Long id) {
        User user = getUser(email);
        Prescription p = prescriptionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Prescription not found"));

        if (!p.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("Unauthorized access.");
        }
        
        if (p.getOrder() != null) {
             p.getOrder().setPrescription(null);
             orderRepository.save(p.getOrder());
        }

        prescriptionRepository.delete(p);
    }
}
