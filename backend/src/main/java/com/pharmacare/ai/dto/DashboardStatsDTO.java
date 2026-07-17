package com.pharmacare.ai.dto;

import lombok.*;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DashboardStatsDTO {

    private Map<String, Object> cards;
    
    private List<ChartDataPoint> monthlyRevenue;
    private List<ChartDataPoint> monthlyOrders;
    private List<ChartDataPoint> categoryDistribution;
    private List<ChartDataPoint> topSellingMedicines;
    private List<ChartDataPoint> prescriptionStatus;
    private List<ChartDataPoint> userRegistrationTrend;
    private List<ChartDataPoint> orderStatusDistribution;
    private List<ChartDataPoint> inventoryLevels;
    private List<ChartDataPoint> lowStockTrend;

    private List<OrderDTO> recentOrders;
    private List<UserProfileDto> recentUsers;
    private List<MedicineResponseDTO> recentMedicines;
    private List<PrescriptionDTO> recentPrescriptions;
    private List<NotificationDTO> recentNotifications;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ChartDataPoint {
        private String label; // e.g. "Jan", "Amoxil", "APPROVED", etc.
        private Object value; // e.g. Double, Integer, etc.
        private Object extraValue; // e.g. secondary metric if needed
    }
}
