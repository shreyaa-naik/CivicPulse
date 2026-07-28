package com.civicpulse.backend.service;

import com.civicpulse.backend.entity.Notification;
import com.civicpulse.backend.entity.Role;
import com.civicpulse.backend.repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class NotificationService {

    @Autowired
    private NotificationRepository notificationRepository;

    public List<Notification> getUserNotifications(Long userId) {
        return notificationRepository.findByRecipientUserIdOrderByCreatedAtDesc(userId);
    }

    public List<Notification> getUnreadNotifications(Long userId) {
        return notificationRepository.findByRecipientUserIdAndIsReadOrderByCreatedAtDesc(userId, false);
    }

    public long getUnreadCount(Long userId) {
        return notificationRepository.countByRecipientUserIdAndIsRead(userId, false);
    }

    @Transactional
    public Notification createNotification(Long recipientUserId, Role recipientRole, String title, String message, Long relatedIssueId) {
        if (recipientUserId == null) {
            // Skip notification if recipient user ID is null
            return null;
        }
        Notification notification = new Notification(recipientUserId, recipientRole, title, message, relatedIssueId);
        return notificationRepository.save(notification);
    }

    @Transactional
    public Notification markAsRead(Long notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new RuntimeException("Notification not found"));
        notification.setIsRead(true);
        return notificationRepository.save(notification);
    }

    @Transactional
    public void markAllAsRead(Long userId) {
        List<Notification> unreadNotifications = getUnreadNotifications(userId);
        for (Notification notification : unreadNotifications) {
            notification.setIsRead(true);
            notificationRepository.save(notification);
        }
    }

    @Transactional
    public void clearAllNotifications(Long userId) {
        notificationRepository.deleteByRecipientUserId(userId);
    }

    // Helper methods for creating specific notification types

    public void notifyIssueSubmitted(Long citizenId, Long issueId, String issueTitle) {
        createNotification(citizenId, Role.CITIZEN, "Issue Submitted Successfully",
                "Your issue '" + issueTitle + "' has been submitted successfully.", issueId);
    }

    public void notifyOfficerAssigned(Long citizenId, Long officerId, Long issueId, String issueTitle) {
        createNotification(citizenId, Role.CITIZEN, "Officer Assigned",
                "An officer has been assigned to your issue '" + issueTitle + "'.", issueId);
        createNotification(officerId, Role.OFFICER, "New Issue Assigned",
                "You have been assigned to issue '" + issueTitle + "'.", issueId);
    }

    public void notifyWorkerStarted(Long citizenId, Long officerId, Long issueId, String issueTitle) {
        createNotification(citizenId, Role.CITIZEN, "Worker Started Working",
                "A worker has started working on your issue '" + issueTitle + "'.", issueId);
        createNotification(officerId, Role.OFFICER, "Worker Started Work",
                "Worker has started working on issue '" + issueTitle + "'.", issueId);
    }

    public void notifyWorkerCompleted(Long citizenId, Long authorityId, Long officerId, Long issueId, String issueTitle) {
        createNotification(citizenId, Role.CITIZEN, "Worker Completed Work",
                "The worker has completed work on your issue '" + issueTitle + "'.", issueId);
        createNotification(authorityId, Role.AUTHORITY, "Worker Completed Task",
                "Worker has completed task for issue '" + issueTitle + "'. Please review.", issueId);
        createNotification(officerId, Role.OFFICER, "Worker Completed Work",
                "Worker has completed work on issue '" + issueTitle + "'.", issueId);
    }

    public void notifyIssueVerified(Long citizenId, Long workerId, Long issueId, String issueTitle) {
        createNotification(citizenId, Role.CITIZEN, "Issue Verified",
                "Your issue '" + issueTitle + "' has been verified and closed. Please rate the service.", issueId);
        createNotification(workerId, Role.WORKER, "Issue Verified",
                "Issue '" + issueTitle + "' has been verified by Authority.", issueId);
    }

    public void notifyIssueRejected(Long citizenId, Long workerId, Long issueId, String issueTitle) {
        createNotification(citizenId, Role.CITIZEN, "Issue Rejected",
                "Your issue '" + issueTitle + "' has been rejected. Please resubmit with more details.", issueId);
        createNotification(workerId, Role.WORKER, "Issue Rejected",
                "Issue '" + issueTitle + "' was rejected by Authority.", issueId);
    }

    public void notifyNewIssueReported(Long authorityId, Long issueId, String issueTitle, String district, String area) {
        String message = "A new issue '" + issueTitle + "' has been reported";
        if (district != null && area != null) {
            message += " in " + district + ", " + area + ".";
        } else if (district != null) {
            message += " in " + district + ".";
        } else {
            message += " and requires attention.";
        }
        createNotification(authorityId, Role.AUTHORITY, "New Civic Issue Reported", message, issueId);
    }

    public void notifyEscalationSubmitted(Long authorityId, Long officerId, Long issueId, String issueTitle) {
        createNotification(authorityId, Role.AUTHORITY, "Escalation Request",
                "Worker has submitted an escalation request for issue '" + issueTitle + "'.", issueId);
        createNotification(officerId, Role.OFFICER, "Escalation Request",
                "Worker has requested escalation for issue '" + issueTitle + "'.", issueId);
    }

    public void notifySLABreached(Long authorityId, Long officerId, Long issueId, String issueTitle) {
        createNotification(authorityId, Role.AUTHORITY, "SLA Breached",
                "SLA has been breached for issue '" + issueTitle + "'.", issueId);
        createNotification(officerId, Role.OFFICER, "SLA Breached",
                "SLA has been breached for issue '" + issueTitle + "'.", issueId);
    }

    public void notifyCitizenRated(Long authorityId, Long issueId, String issueTitle) {
        createNotification(authorityId, Role.AUTHORITY, "Citizen Rating Submitted",
                "Citizen has submitted a rating for issue '" + issueTitle + "'.", issueId);
    }

    public void notifyTaskAssigned(Long workerId, Long issueId, String issueTitle) {
        createNotification(workerId, Role.WORKER, "New Task Assigned",
                "You have been assigned to task '" + issueTitle + "'.", issueId);
    }

    public void notifyAssignmentUpdated(Long workerId, Long issueId, String issueTitle) {
        createNotification(workerId, Role.WORKER, "Assignment Updated",
                "Officer has updated the assignment for issue '" + issueTitle + "'.", issueId);
    }

    public void notifyEscalationResponse(Long workerId, Long issueId, String issueTitle) {
        createNotification(workerId, Role.WORKER, "Escalation Response",
                "Officer has responded to your escalation request for issue '" + issueTitle + "'.", issueId);
    }

    public void notifySLADueSoon(Long officerId, Long issueId, String issueTitle) {
        createNotification(officerId, Role.OFFICER, "SLA Due Soon",
                "SLA is due soon for issue '" + issueTitle + "'.", issueId);
    }
}
