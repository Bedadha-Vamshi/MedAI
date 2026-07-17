package com.pharmacare.ai.mapper;

import com.pharmacare.ai.dto.OrderDTO;
import com.pharmacare.ai.dto.OrderItemDTO;
import com.pharmacare.ai.entity.Order;
import com.pharmacare.ai.entity.OrderItem;
import org.springframework.stereotype.Component;

import java.util.stream.Collectors;

@Component
public class OrderMapper {

    public OrderDTO toDto(Order order) {
        if (order == null) return null;

        return OrderDTO.builder()
                .id(order.getId())
                .orderNumber(order.getOrderNumber())
                .userId(order.getUser().getId())
                .totalAmount(order.getTotalAmount())
                .discount(order.getDiscount())
                .deliveryCharge(order.getDeliveryCharge())
                .finalAmount(order.getFinalAmount())
                .paymentMethod(order.getPaymentMethod())
                .paymentStatus(order.getPaymentStatus())
                .orderStatus(order.getOrderStatus())
                .shippingAddress(order.getShippingAddress())
                .phoneNumber(order.getPhoneNumber())
                .createdAt(order.getCreatedAt() != null ? order.getCreatedAt().toString() : null)
                .orderItems(order.getOrderItems().stream().map(this::toItemDto).collect(Collectors.toList()))
                .prescriptionId(order.getPrescription() != null ? order.getPrescription().getId() : null)
                .prescriptionStatus(order.getPrescription() != null ? order.getPrescription().getStatus().name() : null)
                .build();
    }

    public OrderItemDTO toItemDto(OrderItem item) {
        if (item == null) return null;

        return OrderItemDTO.builder()
                .id(item.getId())
                .medicineId(item.getMedicine().getId())
                .medicineName(item.getMedicine().getMedicineName())
                .imageUrl(item.getMedicine().getImageUrl())
                .quantity(item.getQuantity())
                .price(item.getPrice())
                .subtotal(item.getSubtotal())
                .build();
    }
}
