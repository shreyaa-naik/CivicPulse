package com.civicpulse.backend.entity;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "issues")
public class Issue {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "issue_id")
    private Long issueId;

    @ManyToOne
    @JoinColumn(name = "reported_by", nullable = false)
    private User reportedBy;

    @OneToMany(mappedBy = "issue", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<IssueTimeline> timeline = new ArrayList<>();

    @Column(name = "title", nullable = false)
    private String title;

    @Column(name = "description", columnDefinition = "TEXT", nullable = false)
    private String description;

    @Column(name = "category", length = 100, nullable = false)
    private String category;

    @Column(name = "location", nullable = false)
    private String location;

    @Column(name = "district", length = 100)
    private String district;

    @Column(name = "area", length = 100)
    private String area;

    @Enumerated(EnumType.STRING)
    @Column(name = "priority", length = 20, nullable = false)
    private IssuePriority priority = IssuePriority.MEDIUM;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", length = 50, nullable = false)
    private IssueStatus status = IssueStatus.REPORTED;

    @Column(name = "deadline")
    private LocalDateTime deadline;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @ManyToOne
    @JoinColumn(name = "assigned_officer_id")
    private User assignedOfficer;

    @ManyToOne
    @JoinColumn(name = "assigned_worker_id")
    private User assignedWorker;

    @ManyToOne
    @JoinColumn(name = "assigned_authority_id")
    private User assignedAuthority;

    @Column(name = "citizen_images", columnDefinition = "TEXT")
    private String citizenImages;

    @Column(name = "completion_comment", columnDefinition = "TEXT")
    private String completionComment;

    @Column(name = "completion_images", columnDefinition = "TEXT")
    private String completionImages;

    @Column(name = "escalation_reason", columnDefinition = "TEXT")
    private String escalationReason;

    @Column(name = "escalation_images", columnDefinition = "TEXT")
    private String escalationImages;

    @Column(name = "rejection_reason", columnDefinition = "TEXT")
    private String rejectionReason;

    @Column(name = "citizen_rating")
    private Integer citizenRating;

    @Column(name = "citizen_rating_comment", columnDefinition = "TEXT")
    private String citizenRatingComment;

    @ManyToOne
    @JoinColumn(name = "citizen_rated_by")
    private User citizenRatedBy;

    @Column(name = "citizen_rated_at")
    private LocalDateTime citizenRatedAt;

    // No-argument constructor
    public Issue() {
        this.status = IssueStatus.REPORTED;
        this.priority = IssuePriority.MEDIUM;
    }

    // A useful constructor for creating a new issue
    public Issue(User reportedBy, String title, String description, String category, String location, LocalDateTime deadline) {
        this.reportedBy = reportedBy;
        this.title = title;
        this.description = description;
        this.category = category;
        this.location = location;
        this.deadline = deadline;
        this.status = IssueStatus.REPORTED;
        this.priority = IssuePriority.MEDIUM;
    }

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    // Getters and Setters
    public Long getIssueId() {
        return issueId;
    }

    public void setIssueId(Long issueId) {
        this.issueId = issueId;
    }

    public User getReportedBy() {
        return reportedBy;
    }

    public void setReportedBy(User reportedBy) {
        this.reportedBy = reportedBy;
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

    public IssuePriority getPriority() {
        return priority;
    }

    public void setPriority(IssuePriority priority) {
        this.priority = priority;
    }

    public IssueStatus getStatus() {
        return status;
    }

    public void setStatus(IssueStatus status) {
        this.status = status;
    }

    public LocalDateTime getDeadline() {
        return deadline;
    }

    public void setDeadline(LocalDateTime deadline) {
        this.deadline = deadline;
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

    public User getAssignedOfficer() {
        return assignedOfficer;
    }

    public void setAssignedOfficer(User assignedOfficer) {
        this.assignedOfficer = assignedOfficer;
    }

    public User getAssignedWorker() {
        return assignedWorker;
    }

    public void setAssignedWorker(User assignedWorker) {
        this.assignedWorker = assignedWorker;
    }

    public User getAssignedAuthority() {
        return assignedAuthority;
    }

    public void setAssignedAuthority(User assignedAuthority) {
        this.assignedAuthority = assignedAuthority;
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

    public User getCitizenRatedBy() {
        return citizenRatedBy;
    }

    public void setCitizenRatedBy(User citizenRatedBy) {
        this.citizenRatedBy = citizenRatedBy;
    }

    public LocalDateTime getCitizenRatedAt() {
        return citizenRatedAt;
    }

    public void setCitizenRatedAt(LocalDateTime citizenRatedAt) {
        this.citizenRatedAt = citizenRatedAt;
    }

    public List<IssueTimeline> getTimeline() {
        return timeline;
    }

    public void setTimeline(List<IssueTimeline> timeline) {
        this.timeline = timeline;
    }
}
