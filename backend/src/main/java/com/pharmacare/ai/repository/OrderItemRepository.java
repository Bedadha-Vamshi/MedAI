package com.pharmacare.ai.repository;

import com.pharmacare.ai.entity.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
    @org.springframework.data.jpa.repository.Query("SELECT COALESCE(SUM(oi.quantity), 0) FROM OrderItem oi WHERE oi.medicine.id = :medicineId AND oi.order.orderStatus IN ('AWAITING_PRESCRIPTION', 'PRESCRIPTION_PENDING', 'CONFIRMED', 'READY_FOR_PACKING')")
    Integer countReservedStockByMedicineId(@org.springframework.data.repository.query.Param("medicineId") Long medicineId);
}
