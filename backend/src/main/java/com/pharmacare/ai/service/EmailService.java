package com.pharmacare.ai.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class EmailService {

    @Autowired(required = false)
    private JavaMailSender mailSender;

    public void sendEmail(String to, String subject, String body) {
        log.info("Sending transactional email to: {} | Subject: {}", to, subject);
        
        if (mailSender == null) {
            log.warn("SMTP host not configured. Fallback: Logging mail output in dev console:\n" +
                     "----------------------------------------\n" +
                     "TO: {}\nSUBJECT: {}\nCONTENT:\n{}\n" +
                     "----------------------------------------", to, subject, body);
            return;
        }

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom("noreply@pharmacare.com");
            message.setTo(to);
            message.setSubject(subject);
            message.setText(body);
            mailSender.send(message);
            log.info("Email successfully dispatched to {}", to);
        } catch (Exception e) {
            log.error("Failed to send email via SMTP", e);
        }
    }
}
