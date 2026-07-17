package com.pharmacare.ai.service;

import com.pharmacare.ai.dto.NotificationDTO;
import com.pharmacare.ai.entity.Notification;
import com.pharmacare.ai.entity.Role;
import com.pharmacare.ai.entity.User;
import com.pharmacare.ai.exception.BadRequestException;
import com.pharmacare.ai.exception.ResourceNotFoundException;
import com.pharmacare.ai.mapper.NotificationMapper;
import com.pharmacare.ai.repository.NotificationRepository;
import com.pharmacare.ai.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final NotificationMapper notificationMapper;

    @Override
    @Transactional
    public void sendNotification(Long userId, String title, String message, String type) {
        User user = null;
        if (userId != null) {
            user = userRepository.findById(userId).orElse(null);
        }

        Notification notification = Notification.builder()
                .user(user)
                .title(title)
                .message(message)
                .type(type)
                .isRead(false)
                .build();

        notificationRepository.save(notification);
    }

    @Override
    @Transactional
    public void sendNotificationToAdminsAndManagers(String title, String message, String type) {
        // Find all ADMINs and MANAGERs
        List<User> recipients = userRepository.findByRoleIn(Arrays.asList(Role.ADMIN, Role.MANAGER));
        
        // Save targeted notifications for each admin/manager
        for (User recipient : recipients) {
            Notification notification = Notification.builder()
                    .user(recipient)
                    .title(title)
                    .message(message)
                    .type(type)
                    .isRead(false)
                    .build();
            notificationRepository.save(notification);
        }

        // Also save one system-wide broadcast notification (user_id IS NULL)
        Notification broadcast = Notification.builder()
                .user(null)
                .title(title)
                .message(message)
                .type(type)
                .isRead(false)
                .build();
        notificationRepository.save(broadcast);
    }

    @Override
    public List<NotificationDTO> getNotificationsForUser(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        // Retrieve notifications targeted to this user or general broadcast notifications
        return notificationRepository.findByUserIdOrUserIsNullOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(notificationMapper::toDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public NotificationDTO markAsRead(String email, Long id) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));

        // Ensure user is authorized to read this notification
        if (notification.getUser() != null && !notification.getUser().getId().equals(user.getId())) {
            // Standard users can't mark other users' notifications as read
            if (!Role.ADMIN.equals(user.getRole()) && !Role.MANAGER.equals(user.getRole())) {
                throw new BadRequestException("Unauthorized access to notification.");
            }
        }

        notification.setRead(true);
        Notification saved = notificationRepository.save(notification);
        return notificationMapper.toDto(saved);
    }

    @Override
    @Transactional
    public void deleteNotification(String email, Long id) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));

        if (notification.getUser() != null && !notification.getUser().getId().equals(user.getId())) {
            if (!Role.ADMIN.equals(user.getRole()) && !Role.MANAGER.equals(user.getRole())) {
                throw new BadRequestException("Unauthorized access to notification.");
            }
        }

        notificationRepository.delete(notification);
    }
}
