package com.pharmacare.ai.service;

import com.pharmacare.ai.dto.*;
import com.pharmacare.ai.entity.*;
import com.pharmacare.ai.mapper.*;
import com.pharmacare.ai.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardServiceImpl implements DashboardService {

    private final OrderRepository orderRepository;
    private final MedicineRepository medicineRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final PrescriptionRepository prescriptionRepository;
    private final NotificationRepository notificationRepository;

    private final OrderMapper orderMapper;
    private final UserMapper userMapper;
    private final MedicineMapper medicineMapper;
    private final PrescriptionMapper prescriptionMapper;
    private final NotificationMapper notificationMapper;

    @Override
    @Transactional(readOnly = true)
    public DashboardStatsDTO getDashboardStats(String email) {
        // 1. Fetch all datasets for in-memory grouping (robust & database-agnostic)
        List<Order> orders = orderRepository.findAll();
        List<Medicine> medicines = medicineRepository.findAll();
        List<Category> categories = categoryRepository.findAll();
        List<User> users = userRepository.findAll();
        List<Prescription> prescriptions = prescriptionRepository.findAll();

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime todayStart = now.toLocalDate().atStartOfDay();

        // 2. Compute Card Stats
        BigDecimal totalRevenue = orders.stream()
                .filter(o -> !"CANCELLED".equalsIgnoreCase(o.getOrderStatus()))
                .map(Order::getFinalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal todayRevenue = orders.stream()
                .filter(o -> !"CANCELLED".equalsIgnoreCase(o.getOrderStatus()) && o.getCreatedAt().isAfter(todayStart))
                .map(Order::getFinalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long totalOrders = orders.size();
        long pendingOrders = orders.stream()
                .filter(o -> Arrays.asList("CONFIRMED", "AWAITING_PRESCRIPTION", "PRESCRIPTION_PENDING").contains(o.getOrderStatus().toUpperCase()))
                .count();
        long completedOrders = orders.stream()
                .filter(o -> "DELIVERED".equalsIgnoreCase(o.getOrderStatus()))
                .count();
        long cancelledOrders = orders.stream()
                .filter(o -> "CANCELLED".equalsIgnoreCase(o.getOrderStatus()))
                .count();

        long totalMedicines = medicines.size();
        long lowStockMedicines = medicines.stream()
                .filter(m -> m.getStock() < m.getMinStock())
                .count();
        long outOfStockMedicines = medicines.stream()
                .filter(m -> m.getStock() == 0)
                .count();
        long totalCategories = categories.size();

        long registeredUsers = users.stream().filter(u -> Role.USER.equals(u.getRole())).count();
        long managers = users.stream().filter(u -> Role.MANAGER.equals(u.getRole())).count();

        long pendingPrescriptions = prescriptions.stream().filter(p -> PrescriptionStatus.PENDING.equals(p.getStatus())).count();
        long approvedPrescriptions = prescriptions.stream().filter(p -> PrescriptionStatus.APPROVED.equals(p.getStatus())).count();
        long rejectedPrescriptions = prescriptions.stream().filter(p -> PrescriptionStatus.REJECTED.equals(p.getStatus())).count();

        Map<String, Object> cards = new HashMap<>();
        cards.put("totalRevenue", totalRevenue);
        cards.put("todayRevenue", todayRevenue);
        cards.put("totalOrders", totalOrders);
        cards.put("pendingOrders", pendingOrders);
        cards.put("completedOrders", completedOrders);
        cards.put("cancelledOrders", cancelledOrders);
        cards.put("totalMedicines", totalMedicines);
        cards.put("lowStockMedicines", lowStockMedicines);
        cards.put("outOfStockMedicines", outOfStockMedicines);
        cards.put("totalCategories", totalCategories);
        cards.put("registeredUsers", registeredUsers);
        cards.put("managers", managers);
        cards.put("pendingPrescriptions", pendingPrescriptions);
        cards.put("approvedPrescriptions", approvedPrescriptions);
        cards.put("rejectedPrescriptions", rejectedPrescriptions);

        // 3. Compute Chart Data
        DateTimeFormatter monthFormatter = DateTimeFormatter.ofPattern("MMM yyyy");
        DateTimeFormatter dateKeyFormatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");

        // Monthly Revenue
        Map<String, BigDecimal> revByMonth = orders.stream()
                .filter(o -> !"CANCELLED".equalsIgnoreCase(o.getOrderStatus()))
                .collect(Collectors.groupingBy(
                        o -> o.getCreatedAt().format(monthFormatter),
                        Collectors.reducing(BigDecimal.ZERO, Order::getFinalAmount, BigDecimal::add)
                ));
        List<DashboardStatsDTO.ChartDataPoint> monthlyRevenueChart = revByMonth.entrySet().stream()
                .map(e -> new DashboardStatsDTO.ChartDataPoint(e.getKey(), e.getValue(), null))
                .sorted(Comparator.comparing(DashboardStatsDTO.ChartDataPoint::getLabel))
                .collect(Collectors.toList());

        // Monthly Orders
        Map<String, Long> ordersByMonth = orders.stream()
                .collect(Collectors.groupingBy(
                        o -> o.getCreatedAt().format(monthFormatter),
                        Collectors.counting()
                ));
        List<DashboardStatsDTO.ChartDataPoint> monthlyOrdersChart = ordersByMonth.entrySet().stream()
                .map(e -> new DashboardStatsDTO.ChartDataPoint(e.getKey(), e.getValue(), null))
                .sorted(Comparator.comparing(DashboardStatsDTO.ChartDataPoint::getLabel))
                .collect(Collectors.toList());

        // Category Distribution
        Map<String, Long> catDist = medicines.stream()
                .collect(Collectors.groupingBy(
                        m -> m.getCategory() != null ? m.getCategory().getName() : "Uncategorized",
                        Collectors.counting()
                ));
        List<DashboardStatsDTO.ChartDataPoint> categoryDistChart = catDist.entrySet().stream()
                .map(e -> new DashboardStatsDTO.ChartDataPoint(e.getKey(), e.getValue(), null))
                .collect(Collectors.toList());

        // Top Selling Medicines
        Map<String, Integer> topSellers = orders.stream()
                .filter(o -> !"CANCELLED".equalsIgnoreCase(o.getOrderStatus()))
                .flatMap(o -> o.getOrderItems().stream())
                .collect(Collectors.groupingBy(
                        oi -> oi.getMedicine() != null ? oi.getMedicine().getMedicineName() : "Unknown",
                        Collectors.summingInt(OrderItem::getQuantity)
                ));
        List<DashboardStatsDTO.ChartDataPoint> topSellingChart = topSellers.entrySet().stream()
                .map(e -> new DashboardStatsDTO.ChartDataPoint(e.getKey(), e.getValue(), null))
                .sorted((a, b) -> Integer.compare((Integer) b.getValue(), (Integer) a.getValue()))
                .limit(5)
                .collect(Collectors.toList());

        // Prescription Status Distribution
        List<DashboardStatsDTO.ChartDataPoint> prescriptionStatusChart = Arrays.asList(
                new DashboardStatsDTO.ChartDataPoint("PENDING", pendingPrescriptions, null),
                new DashboardStatsDTO.ChartDataPoint("APPROVED", approvedPrescriptions, null),
                new DashboardStatsDTO.ChartDataPoint("REJECTED", rejectedPrescriptions, null)
        );

        // User Registration Trend
        Map<String, Long> userReg = users.stream()
                .collect(Collectors.groupingBy(
                        u -> u.getCreatedAt().format(dateKeyFormatter),
                        Collectors.counting()
                ));
        List<DashboardStatsDTO.ChartDataPoint> userRegChart = userReg.entrySet().stream()
                .map(e -> new DashboardStatsDTO.ChartDataPoint(e.getKey(), e.getValue(), null))
                .sorted(Comparator.comparing(DashboardStatsDTO.ChartDataPoint::getLabel))
                .limit(10) // Show last 10 days
                .collect(Collectors.toList());

        // Order Status Distribution
        Map<String, Long> orderStatusDist = orders.stream()
                .collect(Collectors.groupingBy(
                        Order::getOrderStatus,
                        Collectors.counting()
                ));
        List<DashboardStatsDTO.ChartDataPoint> orderStatusChart = orderStatusDist.entrySet().stream()
                .map(e -> new DashboardStatsDTO.ChartDataPoint(e.getKey(), e.getValue(), null))
                .collect(Collectors.toList());

        // Inventory Levels (Top 10 Medicines by stock)
        List<DashboardStatsDTO.ChartDataPoint> inventoryChart = medicines.stream()
                .map(m -> new DashboardStatsDTO.ChartDataPoint(m.getMedicineName(), m.getStock(), null))
                .sorted((a, b) -> Integer.compare((Integer) b.getValue(), (Integer) a.getValue()))
                .limit(10)
                .collect(Collectors.toList());

        // Low Stock Trend (Medicines under minimum stock)
        List<DashboardStatsDTO.ChartDataPoint> lowStockChart = medicines.stream()
                .filter(m -> m.getStock() < m.getMinStock())
                .map(m -> new DashboardStatsDTO.ChartDataPoint(m.getMedicineName(), m.getStock(), m.getMinStock()))
                .collect(Collectors.toList());

        // 4. Fetch Recent Items
        PageRequest limitFive = PageRequest.of(0, 5, Sort.by(Sort.Direction.DESC, "createdAt"));
        
        List<OrderDTO> recentOrders = orderRepository.findAll(limitFive).getContent().stream()
                .map(orderMapper::toDto)
                .collect(Collectors.toList());

        List<UserProfileDto> recentUsers = userRepository.findAll(limitFive).getContent().stream()
                .map(userMapper::toDto)
                .collect(Collectors.toList());

        List<MedicineResponseDTO> recentMedicines = medicineRepository.findAll(limitFive).getContent().stream()
                .map(medicineMapper::toDto)
                .collect(Collectors.toList());

        List<PrescriptionDTO> recentPrescriptions = prescriptionRepository.findAll(limitFive).getContent().stream()
                .map(prescriptionMapper::toDto)
                .collect(Collectors.toList());

        List<NotificationDTO> recentNotifications = notificationRepository.findAll(limitFive).getContent().stream()
                .map(notificationMapper::toDto)
                .collect(Collectors.toList());

        return DashboardStatsDTO.builder()
                .cards(cards)
                .monthlyRevenue(monthlyRevenueChart)
                .monthlyOrders(monthlyOrdersChart)
                .categoryDistribution(categoryDistChart)
                .topSellingMedicines(topSellingChart)
                .prescriptionStatus(prescriptionStatusChart)
                .userRegistrationTrend(userRegChart)
                .orderStatusDistribution(orderStatusChart)
                .inventoryLevels(inventoryChart)
                .lowStockTrend(lowStockChart)
                .recentOrders(recentOrders)
                .recentUsers(recentUsers)
                .recentMedicines(recentMedicines)
                .recentPrescriptions(recentPrescriptions)
                .recentNotifications(recentNotifications)
                .build();
    }
}
