package com.pharmacare.ai.service;

import com.pharmacare.ai.dto.OrderDTO;
import com.pharmacare.ai.dto.OrderRequestDTO;
import java.util.List;

public interface OrderService {
    OrderDTO checkout(String email, OrderRequestDTO requestDTO);
    List<OrderDTO> getUserOrders(String email);
    OrderDTO getOrderById(String email, Long orderId);
    OrderDTO cancelOrder(String email, Long orderId);
}
