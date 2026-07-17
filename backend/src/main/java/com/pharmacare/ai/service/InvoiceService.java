package com.pharmacare.ai.service;

import com.pharmacare.ai.dto.InvoiceDTO;
import com.pharmacare.ai.entity.*;
import com.pharmacare.ai.exception.BadRequestException;
import com.pharmacare.ai.exception.ResourceNotFoundException;
import com.pharmacare.ai.repository.OrderRepository;
import com.pharmacare.ai.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class InvoiceService {

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;

    private static final BigDecimal GST_RATE = new BigDecimal("0.05"); // 5% GST

    @Transactional(readOnly = true)
    public InvoiceDTO generateInvoice(String email, Long orderId) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderId));

        if (!order.getUser().getId().equals(user.getId())
                && !Role.ADMIN.equals(user.getRole())) {
            throw new BadRequestException("Access denied to this order.");
        }

        List<InvoiceDTO.InvoiceItemDTO> items = order.getOrderItems().stream()
                .map(oi -> {
                    BigDecimal disc = oi.getMedicine() != null
                            ? oi.getMedicine().getDiscount() : BigDecimal.ZERO;
                    return InvoiceDTO.InvoiceItemDTO.builder()
                            .medicineName(oi.getMedicine() != null ? oi.getMedicine().getMedicineName() : "Unknown")
                            .genericName(oi.getMedicine() != null ? oi.getMedicine().getGenericName() : null)
                            .manufacturer(oi.getMedicine() != null ? oi.getMedicine().getManufacturer() : null)
                            .quantity(oi.getQuantity())
                            .unitPrice(oi.getPrice())
                            .discount(disc)
                            .subtotal(oi.getSubtotal())
                            .build();
                })
                .collect(Collectors.toList());

        BigDecimal subtotal = order.getTotalAmount();
        BigDecimal discount = order.getDiscount() != null ? order.getDiscount() : BigDecimal.ZERO;
        BigDecimal delivery = order.getDeliveryCharge();
        BigDecimal gst = order.getFinalAmount().multiply(GST_RATE).setScale(2, RoundingMode.HALF_UP);
        BigDecimal grandTotal = order.getFinalAmount();

        return InvoiceDTO.builder()
                .invoiceNumber("INV-" + String.format("%06d", order.getId()))
                .invoiceDate(LocalDateTime.now())
                .customerName(user.getFirstName() + " " + user.getLastName())
                .customerEmail(user.getEmail())
                .customerPhone(user.getPhone())
                .shippingAddress(order.getShippingAddress())
                .orderId(order.getId())
                .orderNumber(order.getOrderNumber())
                .paymentMethod(order.getPaymentMethod())
                .paymentStatus(order.getPaymentStatus())
                .orderStatus(order.getOrderStatus())
                .items(items)
                .subtotal(subtotal)
                .discount(discount)
                .deliveryCharge(delivery)
                .gstAmount(gst)
                .grandTotal(grandTotal)
                .build();
    }
}
