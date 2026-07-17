package com.pharmacare.ai.repository;

import com.pharmacare.ai.entity.Offer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.time.LocalDateTime;
import java.util.List;

public interface OfferRepository extends JpaRepository<Offer, Long> {
    @Query("SELECT o FROM Offer o WHERE o.status = 'ACTIVE' AND (o.endDate IS NULL OR o.endDate > :now)")
    List<Offer> findActiveOffers(LocalDateTime now);
}
