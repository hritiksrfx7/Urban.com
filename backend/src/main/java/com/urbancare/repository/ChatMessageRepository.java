
package com.urbancare.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.urbancare.entity.ChatMessage;

@Repository
public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {

    // Get all messages between customer and admin
    List<ChatMessage> findBySenderIdAndReceiverIdOrReceiverIdAndSenderIdOrderBySentAtAsc(
            Long senderId, Long receiverId,
            Long senderId2, Long receiverId2
    );

    // Get latest messages for a user
    List<ChatMessage> findBySenderIdOrReceiverIdOrderBySentAtDesc(
            Long senderId, Long receiverId
    );
    List<ChatMessage> findDistinctBySenderIdOrReceiverId(
            Long senderId, Long receiverId
    );
}
