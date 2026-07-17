package com.pharmacare.ai.repository;

import com.pharmacare.ai.entity.AuditLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;

@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {

    @Query("SELECT al FROM AuditLog al WHERE " +
            "(:searchTerm IS NULL OR :searchTerm = '' OR " +
            "LOWER(al.action) LIKE LOWER(CONCAT('%', :searchTerm, '%')) OR " +
            "LOWER(al.module) LIKE LOWER(CONCAT('%', :searchTerm, '%')) OR " +
            "LOWER(al.description) LIKE LOWER(CONCAT('%', :searchTerm, '%')) OR " +
            "LOWER(al.user.firstName) LIKE LOWER(CONCAT('%', :searchTerm, '%')) OR " +
            "LOWER(al.user.lastName) LIKE LOWER(CONCAT('%', :searchTerm, '%')) OR " +
            "LOWER(al.user.email) LIKE LOWER(CONCAT('%', :searchTerm, '%'))) " +
            "AND (:module IS NULL OR :module = '' OR al.module = :module) " +
            "AND (:startDate IS NULL OR al.createdAt >= :startDate) " +
            "AND (:endDate IS NULL OR al.createdAt <= :endDate)")
    Page<AuditLog> searchAuditLogs(
            @Param("searchTerm") String searchTerm,
            @Param("module") String module,
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate,
            Pageable pageable);
}
