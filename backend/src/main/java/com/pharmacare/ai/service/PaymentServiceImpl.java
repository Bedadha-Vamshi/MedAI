package com.pharmacare.ai.service;

import com.pharmacare.ai.dto.PaymentDTO;
import com.pharmacare.ai.dto.PaymentVerifyDTO;
import com.pharmacare.ai.entity.*;
import com.pharmacare.ai.exception.BadRequestException;
import com.pharmacare.ai.exception.ResourceNotFoundException;
import com.pharmacare.ai.repository.OrderRepository;
import com.pharmacare.ai.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentServiceImpl implements PaymentService {

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public PaymentDTO createPaymentSession(String email, Long orderId, String gateway) {
        User user = getUser(email);
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderId));

        if (!order.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("Access denied.");
        }

        log.info("Creating payment session for order #{} using gateway {}", order.getOrderNumber(), gateway);

        // Simulation parameters
        String clientSecret = "cs_" + UUID.randomUUID().toString().replace("-", "");
        String transactionId = "tx_" + UUID.randomUUID().toString().replace("-", "").substring(0, 12);

        return PaymentDTO.builder()
                .orderId(order.getId())
                .orderNumber(order.getOrderNumber())
                .amount(order.getFinalAmount())
                .currency("INR")
                .paymentStatus("PENDING")
                .gatewayName(gateway.toUpperCase())
                .transactionId(transactionId)
                .clientSecret(clientSecret)
                .build();
    }

    @Override
    @Transactional
    public PaymentDTO verifyPayment(String email, PaymentVerifyDTO dto) {
        User user = getUser(email);
        Order order = orderRepository.findById(dto.getOrderId())
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + dto.getOrderId()));

        if (!order.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("Access denied.");
        }

        log.info("Verifying transaction #{} with status {}", dto.getTransactionId(), dto.getStatus());

        if ("SUCCESS".equalsIgnoreCase(dto.getStatus())) {
            order.setPaymentStatus("PAID");
            order.setOrderStatus("CONFIRMED");
        } else {
            order.setPaymentStatus("FAILED");
        }
        orderRepository.save(order);

        return PaymentDTO.builder()
                .orderId(order.getId())
                .orderNumber(order.getOrderNumber())
                .amount(order.getFinalAmount())
                .currency("INR")
                .paymentStatus(order.getPaymentStatus())
                .gatewayName(dto.getGatewayName())
                .transactionId(dto.getTransactionId())
                .build();
    }

    @Override
    @Transactional
    public PaymentDTO processRefund(String email, Long orderId) {
        User user = getUser(email);
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderId));

        if (!Role.ADMIN.equals(user.getRole())) {
            throw new BadRequestException("Only administrators can trigger refunds.");
        }

        if (!"PAID".equalsIgnoreCase(order.getPaymentStatus())) {
            throw new BadRequestException("Only fully paid orders can be refunded.");
        }

        log.info("Refunding order #{}", order.getOrderNumber());
        order.setPaymentStatus("REFUNDED");
        order.setOrderStatus("CANCELLED");
        orderRepository.save(order);

        return PaymentDTO.builder()
                .orderId(order.getId())
                .orderNumber(order.getOrderNumber())
                .amount(order.getFinalAmount())
                .currency("INR")
                .paymentStatus("REFUNDED")
                .gatewayName("STRIPE")
                .transactionId("ref_" + UUID.randomUUID().toString().replace("-", "").substring(0, 10))
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public PaymentDTO getPaymentDetails(String email, Long orderId) {
        User user = getUser(email);
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderId));

        if (!order.getUser().getId().equals(user.getId()) && !Role.ADMIN.equals(user.getRole())) {
            throw new BadRequestException("Access denied.");
        }

        return PaymentDTO.builder()
                .orderId(order.getId())
                .orderNumber(order.getOrderNumber())
                .amount(order.getFinalAmount())
                .currency("INR")
                .paymentStatus(order.getPaymentStatus())
                .gatewayName("STRIPE")
                .transactionId("tx_history_" + order.getId())
                .build();
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }
}
