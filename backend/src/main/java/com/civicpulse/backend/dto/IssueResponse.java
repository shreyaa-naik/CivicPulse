package com.civicpulse.backend.dto;

import java.time.LocalDateTime;

public class IssueResponse {

    private Long issueId;
    private String title;
    private String description;
    private String category;
    private String location;
    private String district;
    private String area;
    private String priority;
    private String status;
    private LocalDateTime deadline;
    private String slaStatus;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private Long reportedBy;
    private Long assignedOfficer;
    private Long assignedWorker;
    private String citizenImages;
    private String completionComment;
    private String completionImages;
    private String escalationReason;
    private String escalationImages;
    private String rejectionReason;
    private Integer citizenRating;
    private String citizenRatingComment;
    private Long citizenRatedBy;
    private LocalDateTime citizenRatedAt;

    // Contact detail fields (embedded for role-based display)
    private String officerName;
    private String officerEmail;
    private String officerPhone;
    private String officerDistrict;
    private String officerArea;
    private String workerName;
    private String workerEmail;
    private String workerPhone;
    private String workerDistrict;
    private String workerArea;
    private String reportedByName;
    private String reportedByEmail;
    private String reportedByPhone;
    private String authorityName;
    private String authorityEmail;
    private String authorityPhone;
    private String authorityDistrict;
    private String authorityArea;

    // No-argument constructor
    public IssueResponse() {
    }

    // Constructor with all fields
    public IssueResponse(Long issueId, String title, String description, String category, String location,
                         String district, String area, String priority, String status, LocalDateTime deadline,
                         LocalDateTime createdAt, LocalDateTime updatedAt, Long reportedBy,
                         Long assignedOfficer, Long assignedWorker) {
        this.issueId = issueId;
        this.title = title;
        this.description = description;
        this.category = category;
        this.location = location;
        this.district = district;
        this.area = area;
        this.priority = priority;
        this.status = status;
        this.deadline = deadline;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
        this.reportedBy = reportedBy;
        this.assignedOfficer = assignedOfficer;
        this.assignedWorker = assignedWorker;
    }

    // Full constructor
    public IssueResponse(Long issueId, String title, String description, String category, String location,
                         String district, String area, String priority, String status, LocalDateTime deadline,
                         LocalDateTime createdAt, LocalDateTime updatedAt, Long reportedBy,
                         Long assignedOfficer, Long assignedWorker, String citizenImages,
                         String completionComment, String completionImages, String escalationReason,
                         String escalationImages, String rejectionReason, Integer citizenRating,
                         String citizenRatingComment, Long citizenRatedBy, LocalDateTime citizenRatedAt) {
        this.issueId = issueId;
        this.title = title;
        this.description = description;
        this.category = category;
        this.location = location;
        this.district = district;
        this.area = area;
        this.priority = priority;
        this.status = status;
        this.deadline = deadline;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
        this.reportedBy = reportedBy;
        this.assignedOfficer = assignedOfficer;
        this.assignedWorker = assignedWorker;
        this.citizenImages = citizenImages;
        this.completionComment = completionComment;
        this.completionImages = completionImages;
        this.escalationReason = escalationReason;
        this.escalationImages = escalationImages;
        this.rejectionReason = rejectionReason;
        this.citizenRating = citizenRating;
        this.citizenRatingComment = citizenRatingComment;
        this.citizenRatedBy = citizenRatedBy;
        this.citizenRatedAt = citizenRatedAt;
    }

    // Getters and Setters
    public Long getIssueId() {
        return issueId;
    }

    public void setIssueId(Long issueId) {
        this.issueId = issueId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public String getDistrict() {
        return district;
    }

    public void setDistrict(String district) {
        this.district = district;
    }

    public String getArea() {
        return area;
    }

    public void setArea(String area) {
        this.area = area;
    }

    public String getPriority() {
        return priority;
    }

    public void setPriority(String priority) {
        this.priority = priority;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public LocalDateTime getDeadline() {
        return deadline;
    }

    public void setDeadline(LocalDateTime deadline) {
        this.deadline = deadline;
    }

    public String getSlaStatus() {
        return slaStatus;
    }

    public void setSlaStatus(String slaStatus) {
        this.slaStatus = slaStatus;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public Long getReportedBy() {
        return reportedBy;
    }

    public void setReportedBy(Long reportedBy) {
        this.reportedBy = reportedBy;
    }

    public Long getAssignedOfficer() {
        return assignedOfficer;
    }

    public void setAssignedOfficer(Long assignedOfficer) {
        this.assignedOfficer = assignedOfficer;
    }

    public Long getAssignedWorker() {
        return assignedWorker;
    }

    public void setAssignedWorker(Long assignedWorker) {
        this.assignedWorker = assignedWorker;
    }

    public String getCitizenImages() {
        return citizenImages;
    }

    public void setCitizenImages(String citizenImages) {
        this.citizenImages = citizenImages;
    }

    public String getCompletionComment() {
        return completionComment;
    }

    public void setCompletionComment(String completionComment) {
        this.completionComment = completionComment;
    }

    public String getCompletionImages() {
        return completionImages;
    }

    public void setCompletionImages(String completionImages) {
        this.completionImages = completionImages;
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

    public String getRejectionReason() {
        return rejectionReason;
    }

    public void setRejectionReason(String rejectionReason) {
        this.rejectionReason = rejectionReason;
    }

    public Integer getCitizenRating() {
        return citizenRating;
    }

    public void setCitizenRating(Integer citizenRating) {
        this.citizenRating = citizenRating;
    }

    public String getCitizenRatingComment() {
        return citizenRatingComment;
    }

    public void setCitizenRatingComment(String citizenRatingComment) {
        this.citizenRatingComment = citizenRatingComment;
    }

    public Long getCitizenRatedBy() {
        return citizenRatedBy;
    }

    public void setCitizenRatedBy(Long citizenRatedBy) {
        this.citizenRatedBy = citizenRatedBy;
    }

    public LocalDateTime getCitizenRatedAt() {
        return citizenRatedAt;
    }

    public void setCitizenRatedAt(LocalDateTime citizenRatedAt) {
        this.citizenRatedAt = citizenRatedAt;
    }

    // Contact detail getters and setters
    public String getOfficerName() {
        return officerName;
    }

    public void setOfficerName(String officerName) {
        this.officerName = officerName;
    }

    public String getOfficerEmail() {
        return officerEmail;
    }

    public void setOfficerEmail(String officerEmail) {
        this.officerEmail = officerEmail;
    }

    public String getOfficerPhone() {
        return officerPhone;
    }

    public void setOfficerPhone(String officerPhone) {
        this.officerPhone = officerPhone;
    }

    public String getOfficerDistrict() {
        return officerDistrict;
    }

    public void setOfficerDistrict(String officerDistrict) {
        this.officerDistrict = officerDistrict;
    }

    public String getOfficerArea() {
        return officerArea;
    }

    public void setOfficerArea(String officerArea) {
        this.officerArea = officerArea;
    }

    public String getWorkerName() {
        return workerName;
    }

    public void setWorkerName(String workerName) {
        this.workerName = workerName;
    }

    public String getWorkerEmail() {
        return workerEmail;
    }

    public void setWorkerEmail(String workerEmail) {
        this.workerEmail = workerEmail;
    }

    public String getWorkerPhone() {
        return workerPhone;
    }

    public void setWorkerPhone(String workerPhone) {
        this.workerPhone = workerPhone;
    }

    public String getWorkerDistrict() {
        return workerDistrict;
    }

    public void setWorkerDistrict(String workerDistrict) {
        this.workerDistrict = workerDistrict;
    }

    public String getWorkerArea() {
        return workerArea;
    }

    public void setWorkerArea(String workerArea) {
        this.workerArea = workerArea;
    }

    public String getReportedByName() {
        return reportedByName;
    }

    public void setReportedByName(String reportedByName) {
        this.reportedByName = reportedByName;
    }

    public String getReportedByEmail() {
        return reportedByEmail;
    }

    public void setReportedByEmail(String reportedByEmail) {
        this.reportedByEmail = reportedByEmail;
    }

    public String getReportedByPhone() {
        return reportedByPhone;
    }

    public void setReportedByPhone(String reportedByPhone) {
        this.reportedByPhone = reportedByPhone;
    }

    public String getAuthorityName() {
        return authorityName;
    }

    public void setAuthorityName(String authorityName) {
        this.authorityName = authorityName;
    }

    public String getAuthorityEmail() {
        return authorityEmail;
    }

    public void setAuthorityEmail(String authorityEmail) {
        this.authorityEmail = authorityEmail;
    }

    public String getAuthorityPhone() {
        return authorityPhone;
    }

    public void setAuthorityPhone(String authorityPhone) {
        this.authorityPhone = authorityPhone;
    }

    public String getAuthorityDistrict() {
        return authorityDistrict;
    }

    public void setAuthorityDistrict(String authorityDistrict) {
        this.authorityDistrict = authorityDistrict;
    }

    public String getAuthorityArea() {
        return authorityArea;
    }

    public void setAuthorityArea(String authorityArea) {
        this.authorityArea = authorityArea;
    }

    @Override
    public String toString() {
        return "IssueResponse{" +
                "issueId=" + issueId +
                ", title='" + title + '\'' +
                ", category='" + category + '\'' +
                ", location='" + location + '\'' +
                ", priority='" + priority + '\'' +
                ", status='" + status + '\'' +
                ", deadline=" + deadline +
                ", createdAt=" + createdAt +
                ", updatedAt=" + updatedAt +
                ", reportedBy=" + reportedBy +
                ", assignedOfficer=" + assignedOfficer +
                ", assignedWorker=" + assignedWorker +
                ", citizenImages='" + citizenImages + '\'' +
                ", completionComment='" + completionComment + '\'' +
                ", completionImages='" + completionImages + '\'' +
                ", escalationReason='" + escalationReason + '\'' +
                ", escalationImages='" + escalationImages + '\'' +
                ", rejectionReason='" + rejectionReason + '\'' +
                ", citizenRating='" + citizenRating + '\'' +
                ", citizenRatingComment='" + citizenRatingComment + '\'' +
                ", officerName='" + officerName + '\'' +
                ", officerEmail='" + officerEmail + '\'' +
                ", officerPhone='" + officerPhone + '\'' +
                ", workerName='" + workerName + '\'' +
                ", workerEmail='" + workerEmail + '\'' +
                ", workerPhone='" + workerPhone + '\'' +
                ", reportedByName='" + reportedByName + '\'' +
                ", reportedByEmail='" + reportedByEmail + '\'' +
                ", reportedByPhone='" + reportedByPhone + '\'' +
                '}';
    }
}