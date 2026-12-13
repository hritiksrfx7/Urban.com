package com.urbancare.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.urbancare.entity.Notification;
import com.urbancare.repository.NotificationRepository;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    // Creates a notification. It never throws, so it can never break
    // the main action (sending a chat message / creating a booking).
    public void create(Long userId, String type, String title,
                       String message, String link) {
        try {
            if (userId == null) {
                return;
            }

            Notification n = new Notification();
            n.setUserId(userId);
            n.setType(type);
            n.setTitle(title);
            n.setMessage(message == null ? "" : cut(message, 200));
            n.setLink(link);
            n.setCreatedAt(LocalDateTime.now());
            n.setSeen(false);

            notificationRepository.save(n);

        } catch (Exception e) {
            System.err.println("Notification error: " + e.getMessage());
        }
    }

    public List<Notification> getLatest(Long userId) {
        return notificationRepository
                .findTop20ByUserIdOrderByCreatedAtDesc(userId);
    }

    public long getUnreadCount(Long userId) {
        return notificationRepository.countByUserIdAndSeenFalse(userId);
    }

    @Transactional
    public void markAllRead(Long userId) {
        List<Notification> unread =
                notificationRepository.findByUserIdAndSeenFalse(userId);

        for (Notification n : unread) {
            n.setSeen(true);
        }

        notificationRepository.saveAll(unread);
    }

    @Transactional
    public void markRead(Long userId, Long notificationId) {
        notificationRepository.findById(notificationId).ifPresent(n -> {
            if (userId.equals(n.getUserId())) {
                n.setSeen(true);
                notificationRepository.save(n);
            }
        });
    }

    private String cut(String text, int max) {
        return text.length() <= max ? text : text.substring(0, max) + "...";
    }
}