
package com.urbancare.controller;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.urbancare.entity.ChatMessage;
import com.urbancare.entity.User;
import com.urbancare.repository.UserRepository;
import com.urbancare.service.ChatMessageService;

@RestController
@RequestMapping("/api/chat")
public class ChatMessageController {

    private final ChatMessageService chatMessageService;
    private final UserRepository userRepository;

    public ChatMessageController(
            ChatMessageService chatMessageService,
            UserRepository userRepository) {
        this.chatMessageService = chatMessageService;
        this.userRepository = userRepository;
    }

    // Send message
    @PostMapping("/send")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> sendMessage(
            @RequestBody ChatMessage chatMessage,
            Authentication authentication) {

        User sender = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        User receiver = userRepository.findById(chatMessage.getReceiverId())
                .orElseThrow(() -> new RuntimeException("Receiver not found"));

        boolean validChat =
                ("CUSTOMER".equals(sender.getRole())
                        && "ADMIN".equals(receiver.getRole()))
                ||
                ("ADMIN".equals(sender.getRole())
                        && "CUSTOMER".equals(receiver.getRole()));

        if (!validChat) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Invalid chat participants");
        }

        chatMessage.setSenderId(sender.getId());

        ChatMessage savedMessage =
                chatMessageService.sendMessage(chatMessage);

        return ResponseEntity.ok(savedMessage);
    }

    // Get conversation
    @GetMapping("/conversation/{otherUserId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> getConversation(
            @PathVariable Long otherUserId,
            Authentication authentication) {

        User currentUser = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        User otherUser = userRepository.findById(otherUserId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        boolean validChat =
                ("CUSTOMER".equals(currentUser.getRole())
                        && "ADMIN".equals(otherUser.getRole()))
                ||
                ("ADMIN".equals(currentUser.getRole())
                        && "CUSTOMER".equals(otherUser.getRole()));

        if (!validChat) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Invalid chat participants");
        }

        List<ChatMessage> messages =
                chatMessageService.getConversation(
                        currentUser.getId(),
                        otherUserId
                );

        return ResponseEntity.ok(messages);
    }

    // Get all customers for Admin Messages dashboard
 // Get all customers for Admin Messages dashboard
    @GetMapping("/admin/customers")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getAllCustomers() {

        List<User> customers = userRepository.findByRole("CUSTOMER");

        List<Map<String, Object>> response = new ArrayList<>();

        for (User customer : customers) {

            List<ChatMessage> messages =
                    chatMessageService.getUserMessages(customer.getId());

            Map<String, Object> customerData = new HashMap<>();

            customerData.put("id", customer.getId());
            customerData.put("name", customer.getFullName());
            customerData.put("email", customer.getEmail());

            if (!messages.isEmpty()) {

                // Latest message
                ChatMessage latestMessage = messages.get(0);

                customerData.put("lastMessage", latestMessage.getMessage());
                customerData.put("time", latestMessage.getSentAt());

            } else {

                customerData.put("lastMessage", "Start a conversation");
                customerData.put("time", null);

            }

            response.add(customerData);
        }

        // Sort customers by latest message time (Newest first)
        response.sort((customer1, customer2) -> {

            LocalDateTime time1 = (LocalDateTime) customer1.get("time");
            LocalDateTime time2 = (LocalDateTime) customer2.get("time");

            if (time1 == null && time2 == null) return 0;
            if (time1 == null) return 1;
            if (time2 == null) return -1;

            return time2.compareTo(time1);
        });

        return ResponseEntity.ok(response);
    }

}
