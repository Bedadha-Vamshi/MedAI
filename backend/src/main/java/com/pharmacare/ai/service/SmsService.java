package com.pharmacare.ai.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class SmsService {

    public void sendSms(String phoneNumber, String message) {
        log.info("Sending transactional SMS to: {} | Content: {}", phoneNumber, message);
        // Simulation
        log.info("SMS successfully dispatched to GSM gateway.");
    }
}
