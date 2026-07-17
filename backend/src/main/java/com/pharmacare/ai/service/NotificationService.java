package com.pharmacare.ai.service;

import com.pharmacare.ai.dto.NotificationDTO;
import java.util.List;

public interface NotificationService {
    void sendNotification(Long userId, String title, String message, String type);
    void sendNotificationToAdminsAndManagers(String title, String message, String type);
    List<NotificationDTO> getNotificationsForUser(String email);
    NotificationDTO markAsRead(String email, Long id);
    void deleteNotification(String email, Long id);
}
