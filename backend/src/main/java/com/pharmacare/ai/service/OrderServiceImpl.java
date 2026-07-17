package com.pharmacare.ai.service;

import com.pharmacare.ai.dto.CartDTO;
import com.pharmacare.ai.dto.CartItemDTO;
import com.pharmacare.ai.dto.OrderDTO;
import com.pharmacare.ai.dto.OrderRequestDTO;
import com.pharmacare.ai.entity.Medicine;
import com.pharmacare.ai.entity.Order;
import com.pharmacare.ai.entity.OrderItem;
import com.pharmacare.ai.entity.Prescription;
import com.pharmacare.ai.entity.User;
import com.pharmacare.ai.exception.BadRequestException;
import com.pharmacare.ai.exception.ResourceNotFoundException;
import com.pharmacare.ai.mapper.OrderMapper;
import com.pharmacare.ai.repository.MedicineRepository;
import com.pharmacare.ai.repository.OrderRepository;
import com.pharmacare.ai.repository.PrescriptionRepository;
import com.pharmacare.ai.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final MedicineRepository medicineRepository;
    private final PrescriptionRepository prescriptionRepository;
    private final CartService cartService;
    private final OrderMapper orderMapper;

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private String generateOrderNumber() {
        return "ORD-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }

    @Override
    @Transactional
    public OrderDTO checkout(String email, OrderRequestDTO requestDTO) {
        User user = getUser(email);
        CartDTO cart = cartService.getCart(email);

        if (cart.getItems() == null || cart.getItems().isEmpty()) {
            throw new BadRequestException("Cannot checkout with an empty cart.");
        }

        // Validate stock, deduct, and check for prescription requirement
        boolean requiresPrescription = false;
        for (CartItemDTO item : cart.getItems()) {
            Medicine medicine = medicineRepository.findById(item.getMedicineId())
                    .orElseThrow(() -> new ResourceNotFoundException("Medicine not found: " + item.getMedicineId()));
            
            if (medicine.getStock() < item.getQuantity()) {
                throw new BadRequestException("Not enough stock for medicine: " + medicine.getMedicineName());
            }
            if (medicine.getPrescriptionRequired() != null && medicine.getPrescriptionRequired()) {
                requiresPrescription = true;
            }
            medicine.setStock(medicine.getStock() - item.getQuantity());
            medicineRepository.save(medicine);
        }

        String initialStatus = "CONFIRMED";
        if (requiresPrescription) {
            if (requestDTO.getPrescriptionId() != null) {
                initialStatus = "PRESCRIPTION_PENDING";
            } else {
                initialStatus = "AWAITING_PRESCRIPTION";
            }
        }

        Order order = Order.builder()
                .orderNumber(generateOrderNumber())
                .user(user)
                .totalAmount(cart.getSubtotal().add(cart.getTotalDiscount()))
                .discount(cart.getTotalDiscount())
                .deliveryCharge(cart.getDeliveryCharge())
                .finalAmount(cart.getGrandTotal())
                .paymentMethod(requestDTO.getPaymentMethod())
                .paymentStatus("PENDING")
                .orderStatus(initialStatus)
                .shippingAddress(requestDTO.getShippingAddress())
                .phoneNumber(requestDTO.getPhoneNumber())
                .build();

        List<OrderItem> orderItems = cart.getItems().stream().map(item -> {
            Medicine medicine = medicineRepository.findById(item.getMedicineId()).get();
            return OrderItem.builder()
                    .order(order)
                    .medicine(medicine)
                    .quantity(item.getQuantity())
                    .price(item.getDiscountedPrice())
                    .subtotal(item.getSubtotal())
                    .build();
        }).collect(Collectors.toList());

        order.setOrderItems(orderItems);
        Order savedOrder = orderRepository.save(order);

        if (requiresPrescription && requestDTO.getPrescriptionId() != null) {
            Prescription prescription = prescriptionRepository.findById(requestDTO.getPrescriptionId())
                    .orElseThrow(() -> new ResourceNotFoundException("Prescription not found"));
            if (!prescription.getUser().getId().equals(user.getId())) {
                throw new BadRequestException("Unauthorized prescription assignment");
            }
            prescription.setOrder(savedOrder);
            prescriptionRepository.save(prescription);
            savedOrder.setPrescription(prescription);
        }

        // Clear user's cart
        cartService.clearCart(email);

        return orderMapper.toDto(savedOrder);
    }

    @Override
    public List<OrderDTO> getUserOrders(String email) {
        User user = getUser(email);
        return orderRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(orderMapper::toDto)
                .collect(Collectors.toList());
    }

    @Override
    public OrderDTO getOrderById(String email, Long orderId) {
        User user = getUser(email);
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));
        
        if (!order.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("You are not authorized to view this order.");
        }
        
        return orderMapper.toDto(order);
    }

    @Override
    @Transactional
    public OrderDTO cancelOrder(String email, Long orderId) {
        User user = getUser(email);
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));

        if (!order.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("You are not authorized to cancel this order.");
        }

        if (order.getOrderStatus().equals("CANCELLED") || order.getOrderStatus().equals("DELIVERED") || order.getOrderStatus().equals("SHIPPED")) {
            throw new BadRequestException("Order cannot be cancelled in its current state: " + order.getOrderStatus());
        }

        // Restore stock
        for (OrderItem item : order.getOrderItems()) {
            Medicine medicine = item.getMedicine();
            medicine.setStock(medicine.getStock() + item.getQuantity());
            medicineRepository.save(medicine);
        }

        order.setOrderStatus("CANCELLED");
        return orderMapper.toDto(orderRepository.save(order));
    }
}
