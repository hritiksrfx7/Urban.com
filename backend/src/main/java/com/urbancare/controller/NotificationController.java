package com.urbancare.controller;

import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.urbancare.entity.User;
import com.urbancare.repository.UserRepository;
import com.urbancare.service.NotificationService;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;
    private final UserRepository userRepository;

    public NotificationController(NotificationService notificationService,
                                  UserRepository userRepository) {
        this.notificationService = notificationService;
        this.userRepository = userRepository;
    }

    private User currentUser(Authentication authentication) {
        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    // Latest notifications + unread count of the logged-in user
    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> getMyNotifications(Authentication authentication) {

        User user = currentUser(authentication);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("unread", notificationService.getUnreadCount(user.getId()));
        response.put("items", notificationService.getLatest(user.getId()));

        return ResponseEntity.ok(response);
    }

    // Mark all as read
    @PutMapping("/read-all")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> markAllRead(Authentication authentication) {

        User user = currentUser(authentication);
        notificationService.markAllRead(user.getId());

        return ResponseEntity.ok(Map.of("message", "All notifications marked as read"));
    }

    // Mark one as read
    @PutMapping("/{id}/read")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> markRead(
            @PathVariable("id") Long id,
            Authentication authentication) {

        User user = currentUser(authentication);
        notificationService.markRead(user.getId(), id);

        return ResponseEntity.ok(Map.of("message", "Notification marked as read"));
    }
}