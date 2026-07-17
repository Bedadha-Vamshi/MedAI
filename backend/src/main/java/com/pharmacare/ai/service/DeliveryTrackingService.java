package com.pharmacare.ai.service;

import com.pharmacare.ai.dto.TrackingDTO;
import com.pharmacare.ai.entity.Order;
import com.pharmacare.ai.entity.Role;
import com.pharmacare.ai.entity.User;
import com.pharmacare.ai.exception.BadRequestException;
import com.pharmacare.ai.exception.ResourceNotFoundException;
import com.pharmacare.ai.repository.OrderRepository;
import com.pharmacare.ai.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DeliveryTrackingService {

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;

    private static final List<String> STATUSES = Arrays.asList(
            "CONFIRMED", "PROCESSING", "PACKED", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED"
    );

    @Transactional(readOnly = true)
    public TrackingDTO getTracking(String email, Long orderId) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));

        if (!order.getUser().getId().equals(user.getId())
                && !Role.ADMIN.equals(user.getRole())
                && !Role.MANAGER.equals(user.getRole())) {
            throw new BadRequestException("Access denied.");
        }

        String currentStatus = order.getOrderStatus().toUpperCase();
        boolean isCancelled = "CANCELLED".equals(currentStatus);

        int currentIdx = STATUSES.indexOf(currentStatus);
        LocalDateTime base = order.getCreatedAt();

        List<TrackingDTO.TrackingStep> timeline = new ArrayList<>();

        // Always add "Order Placed"
        timeline.add(TrackingDTO.TrackingStep.builder()
                .status("ORDER_PLACED")
                .label("Order Placed")
                .description("Your order has been placed successfully.")
                .timestamp(base)
                .completed(true)
                .current("CONFIRMED".equals(currentStatus) && !isCancelled)
                .build());

        // Add standard steps
        String[][] steps = {
                {"PROCESSING",       "Order Confirmed",    "Your order has been confirmed and is being processed."},
                {"PACKED",           "Packed",             "Your medicines have been carefully packed."},
                {"SHIPPED",          "Dispatched",         "Your order is on its way to our delivery partner."},
                {"OUT_FOR_DELIVERY", "Out for Delivery",   "Our delivery agent is on the way to your address."},
                {"DELIVERED",        "Delivered",          "Your order has been delivered. Enjoy good health!"},
        };

        for (int i = 0; i < steps.length; i++) {
            String status = steps[i][0];
            String label  = steps[i][1];
            String desc   = steps[i][2];
            int statusIdx = STATUSES.indexOf(status);
            boolean completed = !isCancelled && currentIdx >= statusIdx;
            boolean current   = !isCancelled && currentIdx == statusIdx;
            LocalDateTime ts  = completed ? base.plusHours((long)(i + 1) * 4) : null;

            timeline.add(TrackingDTO.TrackingStep.builder()
                    .status(status).label(label).description(desc)
                    .timestamp(ts).completed(completed).current(current)
                    .build());
        }

        if (isCancelled) {
            timeline.add(TrackingDTO.TrackingStep.builder()
                    .status("CANCELLED").label("Cancelled").description("This order was cancelled.")
                    .timestamp(order.getUpdatedAt()).completed(true).current(true)
                    .build());
        }

        LocalDateTime estimatedDelivery = isCancelled ? null
                : "DELIVERED".equals(currentStatus)
                    ? order.getUpdatedAt()
                    : base.plusDays(5);

        return TrackingDTO.builder()
                .orderId(order.getId())
                .orderNumber(order.getOrderNumber())
                .currentStatus(currentStatus)
                .estimatedDelivery(estimatedDelivery)
                .timeline(timeline)
                .build();
    }
}
