package com.civicpulse.backend.dto;

public class EscalateWorkRequest {
    private String escalationReason;
    private String escalationImages;

    public EscalateWorkRequest() {
    }

    public EscalateWorkRequest(String escalationReason, String escalationImages) {
        this.escalationReason = escalationReason;
        this.escalationImages = escalationImages;
    }

    public String getEscalationReason() {
        return escalationReason;
    }

    public void setEscalationReason(String escalationReason) {
        this.escalationReason = escalationReason;
    }

    public String getEscalationImages() {
        return escalationImages;
    }

    public void setEscalationImages(String escalationImages) {
        this.escalationImages = escalationImages;
    }
}
