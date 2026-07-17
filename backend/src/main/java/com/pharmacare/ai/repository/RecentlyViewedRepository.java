package com.pharmacare.ai.repository;

import com.pharmacare.ai.entity.RecentlyViewed;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface RecentlyViewedRepository extends JpaRepository<RecentlyViewed, Long> {
    List<RecentlyViewed> findByUserIdOrderByViewedAtDesc(Long userId, Pageable pageable);
    Optional<RecentlyViewed> findByUserIdAndMedicineId(Long userId, Long medicineId);

    @Modifying
    @Query("DELETE FROM RecentlyViewed r WHERE r.user.id = :userId AND r.medicine.id = :medicineId")
    void deleteByUserIdAndMedicineId(@Param("userId") Long userId, @Param("medicineId") Long medicineId);
}
