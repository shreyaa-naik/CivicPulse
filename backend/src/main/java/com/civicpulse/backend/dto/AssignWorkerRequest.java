package com.civicpulse.backend.dto;

public class AssignWorkerRequest {

    private Long issueId;
    private Long workerId;

    // No-argument constructor
    public AssignWorkerRequest() {
    }

    // Constructor with all fields
    public AssignWorkerRequest(Long issueId, Long workerId) {
        this.issueId = issueId;
        this.workerId = workerId;
    }

    // Getters and Setters
    public Long getIssueId() {
        return issueId;
    }

    public void setIssueId(Long issueId) {
        this.issueId = issueId;
    }

    public Long getWorkerId() {
        return workerId;
    }

    public void setWorkerId(Long workerId) {
        this.workerId = workerId;
    }

    @Override
    public String toString() {
        return "AssignWorkerRequest{" +
                "issueId=" + issueId +
                ", workerId=" + workerId +
                '}';
    }
}
