package com.pharmacare.ai.repository;

import com.pharmacare.ai.entity.Prescription;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PrescriptionRepository extends JpaRepository<Prescription, Long> {
    List<Prescription> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<Prescription> findByOrder_Id(Long orderId);
    List<Prescription> findByStatusOrderByCreatedAtDesc(com.pharmacare.ai.entity.PrescriptionStatus status);
    List<Prescription> findAllByOrderByCreatedAtDesc();
}
