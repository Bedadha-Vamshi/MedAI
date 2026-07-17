package com.pharmacare.ai.repository;

import com.pharmacare.ai.entity.Review;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    Page<Review> findByMedicineId(Long medicineId, Pageable pageable);
    Optional<Review> findByUserIdAndMedicineId(Long userId, Long medicineId);
    boolean existsByUserIdAndMedicineId(Long userId, Long medicineId);
    List<Review> findByMedicineId(Long medicineId);

    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.medicine.id = :medicineId")
    Double findAverageRatingByMedicineId(@Param("medicineId") Long medicineId);

    @Query("SELECT r.rating, COUNT(r) FROM Review r WHERE r.medicine.id = :medicineId GROUP BY r.rating ORDER BY r.rating DESC")
    List<Object[]> findRatingDistributionByMedicineId(@Param("medicineId") Long medicineId);

    long countByMedicineId(Long medicineId);
}
