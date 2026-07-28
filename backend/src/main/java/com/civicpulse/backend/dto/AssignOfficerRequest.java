package com.civicpulse.backend.dto;

public class AssignOfficerRequest {

    private Long issueId;
    private Long officerId;

    // No-argument constructor
    public AssignOfficerRequest() {
    }

    // Constructor with all fields
    public AssignOfficerRequest(Long issueId, Long officerId) {
        this.issueId = issueId;
        this.officerId = officerId;
    }

    // Getters and Setters
    public Long getIssueId() {
        return issueId;
    }

    public void setIssueId(Long issueId) {
        this.issueId = issueId;
    }

    public Long getOfficerId() {
        return officerId;
    }

    public void setOfficerId(Long officerId) {
        this.officerId = officerId;
    }

    @Override
    public String toString() {
        return "AssignOfficerRequest{" +
                "issueId=" + issueId +
                ", officerId=" + officerId +
                '}';
    }
}
