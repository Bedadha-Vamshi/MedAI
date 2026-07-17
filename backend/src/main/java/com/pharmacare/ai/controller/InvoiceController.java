package com.pharmacare.ai.controller;

import com.pharmacare.ai.dto.InvoiceDTO;
import com.pharmacare.ai.service.InvoiceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/orders")
@RequiredArgsConstructor
public class InvoiceController {

    private final InvoiceService invoiceService;

    @GetMapping("/{orderId}/invoice")
    public ResponseEntity<InvoiceDTO> getInvoice(@PathVariable Long orderId, Authentication auth) {
        return ResponseEntity.ok(invoiceService.generateInvoice(auth.getName(), orderId));
    }
}
