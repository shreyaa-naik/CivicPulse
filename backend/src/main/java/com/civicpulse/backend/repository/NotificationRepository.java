package com.civicpulse.backend.repository;

import com.civicpulse.backend.entity.Notification;
import com.civicpulse.backend.entity.Role;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    List<Notification> findByRecipientUserIdOrderByCreatedAtDesc(Long recipientUserId);

    List<Notification> findByRecipientUserIdAndIsReadOrderByCreatedAtDesc(Long recipientUserId, Boolean isRead);

    long countByRecipientUserIdAndIsRead(Long recipientUserId, Boolean isRead);

    void deleteByRecipientUserId(Long recipientUserId);
}
