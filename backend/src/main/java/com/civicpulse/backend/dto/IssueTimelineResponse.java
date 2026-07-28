package com.civicpulse.backend.dto;

import java.time.LocalDateTime;

public class IssueTimelineResponse {
    private Long id;
    private String eventName;
    private String userName;
    private String userRole;
    private LocalDateTime timestamp;
    private String description;

    public IssueTimelineResponse() {
    }

    public IssueTimelineResponse(Long id, String eventName, String userName, String userRole, LocalDateTime timestamp, String description) {
        this.id = id;
        this.eventName = eventName;
        this.userName = userName;
        this.userRole = userRole;
        this.timestamp = timestamp;
        this.description = description;
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getEventName() {
        return eventName;
    }

    public void setEventName(String eventName) {
        this.eventName = eventName;
    }

    public String getUserName() {
        return userName;
    }

    public void setUserName(String userName) {
        this.userName = userName;
    }

    public String getUserRole() {
        return userRole;
    }

    public void setUserRole(String userRole) {
        this.userRole = userRole;
    }

    public LocalDateTime getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(LocalDateTime timestamp) {
        this.timestamp = timestamp;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }
}
