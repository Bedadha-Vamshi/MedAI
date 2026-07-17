package com.pharmacare.ai.dto;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class InvoiceDTO {
    private String invoiceNumber;
    private LocalDateTime invoiceDate;

    // Customer
    private String customerName;
    private String customerEmail;
    private String customerPhone;
    private String shippingAddress;

    // Order
    private Long orderId;
    private String orderNumber;
    private String paymentMethod;
    private String paymentStatus;
    private String orderStatus;

    // Items
    private List<InvoiceItemDTO> items;

    // Totals
    private BigDecimal subtotal;
    private BigDecimal discount;
    private BigDecimal couponDiscount;
    private String couponCode;
    private BigDecimal deliveryCharge;
    private BigDecimal gstAmount;
    private BigDecimal grandTotal;

    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class InvoiceItemDTO {
        private String medicineName;
        private String genericName;
        private String manufacturer;
        private Integer quantity;
        private BigDecimal unitPrice;
        private BigDecimal discount;
        private BigDecimal subtotal;
    }
}
