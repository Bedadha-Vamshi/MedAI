package com.pharmacare.ai.util;

import com.pharmacare.ai.entity.Medicine;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

/**
 * JPA Specification builder for dynamic medicine filtering.
 * Combines multiple predicates based on optional parameters.
 */
public class MedicineSpecification {

    private MedicineSpecification() {}

    public static Specification<Medicine> buildFilter(
            String keyword,
            Long categoryId,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            Boolean prescriptionRequired,
            Boolean inStock,
            String status
    ) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            // Default to only ACTIVE medicines unless admin specifies status
            if (status != null && !status.isBlank()) {
                predicates.add(cb.equal(root.get("status"), status));
            } else {
                predicates.add(cb.equal(root.get("status"), "ACTIVE"));
            }

            // Keyword search: name, generic name, manufacturer
            if (keyword != null && !keyword.isBlank()) {
                String like = "%" + keyword.toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("medicineName")), like),
                        cb.like(cb.lower(root.get("genericName")), like),
                        cb.like(cb.lower(root.get("manufacturer")), like)
                ));
            }

            // Category filter
            if (categoryId != null) {
                predicates.add(cb.equal(root.get("category").get("id"), categoryId));
            }

            // Price range filter
            if (minPrice != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("price"), minPrice));
            }
            if (maxPrice != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("price"), maxPrice));
            }

            // Prescription required filter
            if (prescriptionRequired != null) {
                predicates.add(cb.equal(root.get("prescriptionRequired"), prescriptionRequired));
            }

            // In-stock filter
            if (Boolean.TRUE.equals(inStock)) {
                predicates.add(cb.greaterThan(root.get("stock"), 0));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
