package com.civicpulse.backend.dto;

public class DashboardStatsResponse {
    private Long totalActiveIssues;
    private Long totalOverdueIssues;
    private Long totalVerifiedIssues;
    private Double averageResolutionTimeDays;

    public DashboardStatsResponse() {
    }

    public DashboardStatsResponse(Long totalActiveIssues, Long totalOverdueIssues, Long totalVerifiedIssues, Double averageResolutionTimeDays) {
        this.totalActiveIssues = totalActiveIssues;
        this.totalOverdueIssues = totalOverdueIssues;
        this.totalVerifiedIssues = totalVerifiedIssues;
        this.averageResolutionTimeDays = averageResolutionTimeDays;
    }

    // Getters and Setters
    public Long getTotalActiveIssues() {
        return totalActiveIssues;
    }

    public void setTotalActiveIssues(Long totalActiveIssues) {
        this.totalActiveIssues = totalActiveIssues;
    }

    public Long getTotalOverdueIssues() {
        return totalOverdueIssues;
    }

    public void setTotalOverdueIssues(Long totalOverdueIssues) {
        this.totalOverdueIssues = totalOverdueIssues;
    }

    public Long getTotalVerifiedIssues() {
        return totalVerifiedIssues;
    }

    public void setTotalVerifiedIssues(Long totalVerifiedIssues) {
        this.totalVerifiedIssues = totalVerifiedIssues;
    }

    public Double getAverageResolutionTimeDays() {
        return averageResolutionTimeDays;
    }

    public void setAverageResolutionTimeDays(Double averageResolutionTimeDays) {
        this.averageResolutionTimeDays = averageResolutionTimeDays;
    }
}
