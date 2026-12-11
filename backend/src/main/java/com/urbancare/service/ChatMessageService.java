
package com.urbancare.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;

import com.urbancare.entity.ChatMessage;
import com.urbancare.repository.ChatMessageRepository;

@Service
public class ChatMessageService {

    private final ChatMessageRepository chatMessageRepository;

    public ChatMessageService(ChatMessageRepository chatMessageRepository) {
        this.chatMessageRepository = chatMessageRepository;
    }

    // Send message
    public ChatMessage sendMessage(ChatMessage chatMessage) {

        chatMessage.setId(null);
        chatMessage.setSentAt(LocalDateTime.now());
        chatMessage.setRead(false);

        return chatMessageRepository.save(chatMessage);
    }

    // Get conversation between customer and admin
    public List<ChatMessage> getConversation(Long customerId, Long adminId) {

        return chatMessageRepository
                .findBySenderIdAndReceiverIdOrReceiverIdAndSenderIdOrderBySentAtAsc(
                        customerId, adminId,
                        customerId, adminId
                );
    }

    // Get all messages sent or received by a user
    public List<ChatMessage> getUserMessages(Long userId) {

        return chatMessageRepository
                .findBySenderIdOrReceiverIdOrderBySentAtDesc(userId, userId);
    }
}
