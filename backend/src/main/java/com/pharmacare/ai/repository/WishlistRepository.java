package com.pharmacare.ai.repository;

import com.pharmacare.ai.entity.Wishlist;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface WishlistRepository extends JpaRepository<Wishlist, Long> {
    List<Wishlist> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<Wishlist> findByUserId(Long userId);
    Optional<Wishlist> findByUserIdAndMedicineId(Long userId, Long medicineId);
    boolean existsByUserIdAndMedicineId(Long userId, Long medicineId);
}
