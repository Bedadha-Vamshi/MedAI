package com.pharmacare.ai.repository;

import com.pharmacare.ai.entity.SearchHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface SearchHistoryRepository extends JpaRepository<SearchHistory, Long> {
    List<SearchHistory> findByUserIdOrderBySearchedAtDesc(Long userId);

    @Query("SELECT s FROM SearchHistory s WHERE s.user.id = :userId ORDER BY s.searchedAt DESC")
    List<SearchHistory> findRecentByUserId(@Param("userId") Long userId);

    @Modifying
    @Query("DELETE FROM SearchHistory s WHERE s.user.id = :userId")
    void deleteAllByUserId(@Param("userId") Long userId);

    @Query("SELECT DISTINCT s.keyword FROM SearchHistory s WHERE s.user.id = :userId ORDER BY MAX(s.searchedAt) DESC")
    List<String> findDistinctKeywordsByUserId(@Param("userId") Long userId);
}
