package com.pharmacare.ai.repository;

import com.pharmacare.ai.entity.Medicine;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.math.BigDecimal;
import java.util.List;

/**
 * Repository extending JpaSpecificationExecutor to support
 * dynamic filtering, search, and multi-criteria queries.
 */
@Repository
public interface MedicineRepository extends JpaRepository<Medicine, Long>, JpaSpecificationExecutor<Medicine> {

    // Full-text search across name, generic name, and manufacturer
    @Query("SELECT m FROM Medicine m WHERE " +
           "LOWER(m.medicineName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(m.genericName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(m.manufacturer) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    Page<Medicine> searchByKeyword(@Param("keyword") String keyword, Pageable pageable);

    // Category-based filtering
    Page<Medicine> findByCategoryId(Long categoryId, Pageable pageable);

    // Price range filtering
    Page<Medicine> findByPriceBetween(BigDecimal minPrice, BigDecimal maxPrice, Pageable pageable);

    // Find active medicines for featured/landing sections — JOIN FETCH category to avoid LazyInitializationException
    @Query("SELECT m FROM Medicine m JOIN FETCH m.category c WHERE m.status = :status ORDER BY m.createdAt DESC")
    List<Medicine> findTop8ByStatusOrderByCreatedAtDesc(@Param("status") String status, Pageable pageable);

    // Overload without pageable for backward compat (used by getFeaturedMedicines)
    @Query("SELECT m FROM Medicine m JOIN FETCH m.category c WHERE m.status = :status ORDER BY m.createdAt DESC LIMIT 8")
    List<Medicine> findTop8ByStatusOrderByCreatedAtDesc(@Param("status") String status);

    // Category count for badges
    long countByCategoryId(Long categoryId);

    // Find by category for related medicines
    Page<Medicine> findByCategoryIdAndIdNot(Long categoryId, Long excludeId, Pageable pageable);
}
