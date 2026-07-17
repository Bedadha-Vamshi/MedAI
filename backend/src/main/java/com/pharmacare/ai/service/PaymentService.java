package com.pharmacare.ai.service;

import com.pharmacare.ai.dto.PaymentDTO;
import com.pharmacare.ai.dto.PaymentVerifyDTO;

public interface PaymentService {
    PaymentDTO createPaymentSession(String email, Long orderId, String gateway);
    PaymentDTO verifyPayment(String email, PaymentVerifyDTO dto);
    PaymentDTO processRefund(String email, Long orderId);
    PaymentDTO getPaymentDetails(String email, Long orderId);
}
