package com.civicpulse.backend.service;

import com.civicpulse.backend.dto.CreateIssueRequest;
import com.civicpulse.backend.dto.IssueResponse;
import com.civicpulse.backend.dto.SubmitRatingRequest;
import com.civicpulse.backend.dto.IssueTimelineResponse;
import com.civicpulse.backend.dto.DashboardStatsResponse;
import com.civicpulse.backend.entity.Issue;
import com.civicpulse.backend.entity.IssuePriority;
import com.civicpulse.backend.entity.IssueStatus;
import com.civicpulse.backend.entity.User;
import com.civicpulse.backend.entity.IssueTimeline;
import com.civicpulse.backend.repository.IssueRepository;
import com.civicpulse.backend.dto.AssignOfficerRequest;
import com.civicpulse.backend.dto.AssignWorkerRequest;
import com.civicpulse.backend.dto.CompleteWorkRequest;
import com.civicpulse.backend.dto.EscalateWorkRequest;
import com.civicpulse.backend.dto.UpdateStatusRequest;
import com.civicpulse.backend.entity.Role;
import com.civicpulse.backend.repository.UserRepository;
import com.civicpulse.backend.repository.IssueTimelineRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import java.util.List;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.stream.Collectors;

@Service
public class IssueService {

    private final IssueRepository issueRepository;
    private final UserRepository userRepository;
    private final IssueTimelineRepository issueTimelineRepository;
    private final NotificationService notificationService;

    public IssueService(IssueRepository issueRepository, UserRepository userRepository, IssueTimelineRepository issueTimelineRepository, NotificationService notificationService) {
        this.issueRepository = issueRepository;
        this.userRepository = userRepository;
        this.issueTimelineRepository = issueTimelineRepository;
        this.notificationService = notificationService;
    }

    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || authentication.getPrincipal() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        Object principal = authentication.getPrincipal();
        if (principal instanceof User user) {
            return user;
        } else if (principal instanceof UserDetails userDetails) {
            return userRepository.findByEmail(userDetails.getUsername())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authenticated user not found"));
        }
        throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authenticated principal is not supported");
    }

    private void addTimelineEvent(Issue issue, String eventName, String userName, String userRole, String description) {
        IssueTimeline timeline = new IssueTimeline(issue, eventName, userName, userRole, LocalDateTime.now(), description);
        issueTimelineRepository.save(timeline);
    }

    private LocalDateTime calculateDeadline(IssuePriority priority) {
        LocalDateTime now = LocalDateTime.now();
        switch (priority) {
            case HIGH:
                return now.plusDays(3);
            case MEDIUM:
                return now.plusDays(7);
            case LOW:
                return now.plusDays(15);
            default:
                return now.plusDays(7);
        }
    }

    private String calculateSLAStatus(Issue issue) {
        if (issue.getStatus() == IssueStatus.VERIFIED) {
            return "COMPLETED";
        }
        
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime deadline = issue.getDeadline();
        
        if (deadline == null) {
            return "UNKNOWN";
        }
        
        if (now.isAfter(deadline)) {
            return "OVERDUE";
        }
        
        long hoursRemaining = java.time.Duration.between(now, deadline).toHours();
        if (hoursRemaining < 24) {
            return "DUE_SOON";
        }
        
        return "ON_TIME";
    }

    private void checkAndRecordSLABreach(Issue issue) {
        if (issue.getStatus() == IssueStatus.VERIFIED) {
            return;
        }
        
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime deadline = issue.getDeadline();
        
        if (deadline == null) {
            return;
        }
        
        if (now.isAfter(deadline)) {
            // Check if SLA breach event already exists
            boolean breachExists = issueTimelineRepository.findByIssueOrderByTimestampAsc(issue)
                    .stream()
                    .anyMatch(t -> t.getEventName().equals("SLA Breached"));
            
            if (!breachExists) {
                addTimelineEvent(issue, "SLA Breached", "System", "SYSTEM",
                        "Issue exceeded its deadline of " + deadline);
            }
        }
    }

    private void checkIssueNotVerified(Issue issue) {
        if (issue.getStatus() == IssueStatus.VERIFIED) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                "This issue has already been verified and closed. No further modifications are allowed.");
        }
    }

    public IssueResponse createIssue(CreateIssueRequest request) {
        User currentUser = getCurrentUser();
        Issue issue = new Issue();
        issue.setReportedBy(currentUser);
        issue.setTitle(request.getTitle());
        issue.setDescription(request.getDescription());
        issue.setCategory(request.getCategory());
        issue.setLocation(request.getLocation());
        issue.setDistrict(request.getDistrict());
        issue.setArea(request.getArea());
        issue.setCitizenImages(request.getCitizenImages());

        IssuePriority priority;
        try {
            priority = IssuePriority.valueOf(request.getPriority().toUpperCase());
        } catch (IllegalArgumentException | NullPointerException e) {
            priority = IssuePriority.MEDIUM;
        }
        issue.setPriority(priority);
        
        // Calculate deadline based on priority
        LocalDateTime deadline = calculateDeadline(priority);
        issue.setDeadline(deadline);

        Issue savedIssue = issueRepository.save(issue);
        
        // Record timeline event
        addTimelineEvent(savedIssue, "Issue Reported", currentUser.getFullName(), currentUser.getRole().name(), 
                        "Issue created: " + savedIssue.getTitle());
        
        // Create notifications
        notificationService.notifyIssueSubmitted(currentUser.getId(), savedIssue.getIssueId(), savedIssue.getTitle());
        
        // Notify all Authority users about the new issue
        List<User> authorityUsers = userRepository.findByRole(Role.AUTHORITY);
        System.out.println("Authority users found: " + authorityUsers.size());
        for (User authority : authorityUsers) {
            System.out.println("Creating notification for Authority: " + authority.getId() + " - " + authority.getEmail());
            notificationService.notifyNewIssueReported(authority.getId(), savedIssue.getIssueId(), savedIssue.getTitle(), savedIssue.getDistrict(), savedIssue.getArea());
        }
        
        return toIssueResponse(savedIssue);
    }

    public List<IssueResponse> getMyIssues() {
        User currentUser = getCurrentUser();
        return issueRepository.findByReportedBy(currentUser)
                .stream()
                .map(this::toIssueResponse)
                .collect(Collectors.toList());
    }

    public List<IssueResponse> getAssignedToMeIssues() {
        User currentUser = getCurrentUser();
        return issueRepository.findByAssignedOfficer(currentUser)
                .stream()
                .map(this::toIssueResponse)
                .collect(Collectors.toList());
    }

    public List<IssueResponse> getWorkerIssues() {
        User currentUser = getCurrentUser();
        return issueRepository.findByAssignedWorker(currentUser)
                .stream()
                .map(this::toIssueResponse)
                .collect(Collectors.toList());
    }

    public IssueResponse updateWorkerIssueStatus(Long issueId, String statusString) {
        User currentUser = getCurrentUser();

        if (currentUser.getRole() != Role.WORKER) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied: only workers can update their task status");
        }

        Issue issue = issueRepository.findById(issueId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Issue not found"));

        checkIssueNotVerified(issue);

        if (issue.getAssignedWorker() == null || !issue.getAssignedWorker().getId().equals(currentUser.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied: issue is not assigned to you");
        }

        IssueStatus newStatus;
        try {
            newStatus = IssueStatus.valueOf(statusString.toUpperCase());
        } catch (IllegalArgumentException | NullPointerException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid status value");
        }

        if (newStatus == IssueStatus.IN_PROGRESS) {
            // Allow transitioning from ASSIGNED, REJECTED, or ESCALATED to IN_PROGRESS
            if (issue.getStatus() != IssueStatus.ASSIGNED &&
                issue.getStatus() != IssueStatus.REJECTED &&
                issue.getStatus() != IssueStatus.ESCALATED) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Invalid status transition: can only start work on ASSIGNED, REJECTED, or ESCALATED issues");
            }
        } else if (newStatus == IssueStatus.COMPLETED) {
            if (issue.getStatus() != IssueStatus.IN_PROGRESS) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Invalid status transition: can only complete work on IN_PROGRESS issues");
            }
        } else {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied: invalid status for worker update");
        }

        issue.setStatus(newStatus);
        Issue savedIssue = issueRepository.save(issue);
        
        // Record timeline event
        String eventName = newStatus == IssueStatus.IN_PROGRESS ? "Worker Started Work" : "Worker Completed Work";
        addTimelineEvent(savedIssue, eventName, currentUser.getFullName(), currentUser.getRole().name(),
                        "Status changed to " + newStatus.name());
        
        // Create notifications
        if (newStatus == IssueStatus.IN_PROGRESS) {
            notificationService.notifyWorkerStarted(savedIssue.getReportedBy().getId(), 
                savedIssue.getAssignedOfficer() != null ? savedIssue.getAssignedOfficer().getId() : null,
                savedIssue.getIssueId(), savedIssue.getTitle());
        } else if (newStatus == IssueStatus.COMPLETED) {
            // Notify all Authority users about worker completion
            List<User> authorityUsers = userRepository.findByRole(Role.AUTHORITY);
            for (User authority : authorityUsers) {
                notificationService.notifyWorkerCompleted(savedIssue.getReportedBy().getId(),
                    authority.getId(),
                    savedIssue.getAssignedOfficer() != null ? savedIssue.getAssignedOfficer().getId() : null,
                    savedIssue.getIssueId(), savedIssue.getTitle());
            }
        }
        
        return toIssueResponse(savedIssue);
    }

    public List<IssueResponse> getAllIssues() {
        User currentUser = getCurrentUser();
        if (currentUser.getRole() != Role.AUTHORITY) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied");
        }
        return issueRepository.findAll()
                .stream()
                .map(this::toIssueResponse)
                .collect(Collectors.toList());
    }

    public IssueResponse getIssueById(Long issueId) {
        User currentUser = getCurrentUser();
        Issue issue = issueRepository.findById(issueId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Issue not found"));

        // Authority can view any issue
        if (currentUser.getRole() == Role.AUTHORITY) {
            return toIssueResponse(issue);
        }

        // Officer can view issues assigned to them
        if (currentUser.getRole() == Role.OFFICER) {
            if (issue.getAssignedOfficer() != null && issue.getAssignedOfficer().getId().equals(currentUser.getId())) {
                return toIssueResponse(issue);
            }
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied: issue is not assigned to you");
        }

        // Worker can view issues assigned to them
        if (currentUser.getRole() == Role.WORKER) {
            if (issue.getAssignedWorker() != null && issue.getAssignedWorker().getId().equals(currentUser.getId())) {
                return toIssueResponse(issue);
            }
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied: issue is not assigned to you");
        }

        // Citizen can view their own issues
        if (issue.getReportedBy().getId().equals(currentUser.getId())) {
            return toIssueResponse(issue);
        }

        throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied");
    }

    public IssueResponse updateIssue(Long issueId, CreateIssueRequest request) {
        User currentUser = getCurrentUser();
        Issue issue = issueRepository.findById(issueId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Issue not found"));

        if (!issue.getReportedBy().getId().equals(currentUser.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied");
        }

        issue.setTitle(request.getTitle());
        issue.setDescription(request.getDescription());
        issue.setCategory(request.getCategory());
        issue.setLocation(request.getLocation());
        issue.setDistrict(request.getDistrict());
        issue.setArea(request.getArea());
        issue.setCitizenImages(request.getCitizenImages());

        IssuePriority priority;
        try {
            priority = IssuePriority.valueOf(request.getPriority().toUpperCase());
        } catch (IllegalArgumentException | NullPointerException e) {
            priority = IssuePriority.MEDIUM;
        }
        issue.setPriority(priority);

        Issue savedIssue = issueRepository.save(issue);
        return toIssueResponse(savedIssue);
    }

    public void deleteIssue(Long issueId) {
        User currentUser = getCurrentUser();
        Issue issue = issueRepository.findById(issueId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Issue not found"));

        checkIssueNotVerified(issue);

        if (!issue.getReportedBy().getId().equals(currentUser.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied");
        }

        // Delete the issue (cascade will handle timeline entries)
        issueRepository.delete(issue);
    }

    public IssueResponse assignOfficer(AssignOfficerRequest request) {
        User currentUser = getCurrentUser();

        if (currentUser.getRole() != Role.AUTHORITY) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied");
        }

        Issue issue = issueRepository.findById(request.getIssueId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Issue not found"));

        checkIssueNotVerified(issue);

        User officer = userRepository.findById(request.getOfficerId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Officer not found"));

        if (officer.getRole() != Role.OFFICER) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Selected user is not an OFFICER");
        }

        issue.setAssignedOfficer(officer);
        issue.setAssignedAuthority(currentUser);

        if (issue.getStatus() == IssueStatus.REPORTED) {
            issue.setStatus(IssueStatus.APPROVED);
        }

        Issue savedIssue = issueRepository.save(issue);
        
        // Record timeline event
        addTimelineEvent(savedIssue, "Officer Assigned", currentUser.getFullName(), currentUser.getRole().name(),
                        "Assigned Officer: " + officer.getFullName());
        
        // Create notifications
        notificationService.notifyOfficerAssigned(savedIssue.getReportedBy().getId(), officer.getId(), 
            savedIssue.getIssueId(), savedIssue.getTitle());
        
        return toIssueResponse(savedIssue);
    }

    public IssueResponse assignWorker(AssignWorkerRequest request) {
        User currentUser = getCurrentUser();

        if (currentUser.getRole() != Role.OFFICER) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied");
        }

        Issue issue = issueRepository.findById(request.getIssueId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Issue not found"));

        checkIssueNotVerified(issue);

        if (issue.getAssignedOfficer() == null || !issue.getAssignedOfficer().getId().equals(currentUser.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied: issue is not assigned to this officer");
        }

        User worker = userRepository.findById(request.getWorkerId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Worker not found"));

        if (worker.getRole() != Role.WORKER) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Selected user is not a WORKER");
        }

        // Validate district: worker must belong to the same district as the issue and the officer
        String issueDistrict = issue.getDistrict();
        String officerDistrict = currentUser.getDistrict();
        String workerDistrict = worker.getDistrict();

        if (issueDistrict == null || officerDistrict == null || workerDistrict == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "District information is missing");
        }

        if (!issueDistrict.equalsIgnoreCase(workerDistrict)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "This Worker does not belong to the Issue's District");
        }

        if (!officerDistrict.equalsIgnoreCase(workerDistrict)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "This Worker does not belong to your District");
        }

        issue.setAssignedWorker(worker);

        // Only transition status if not already in a later final stage
        if (issue.getStatus() != IssueStatus.IN_PROGRESS
                && issue.getStatus() != IssueStatus.COMPLETED
                && issue.getStatus() != IssueStatus.RESOLVED
                && issue.getStatus() != IssueStatus.CLOSED
                && issue.getStatus() != IssueStatus.VERIFIED) {
            // If the issue was ESCALATED and we're reassigning, go back to ASSIGNED
            if (issue.getStatus() == IssueStatus.ESCALATED || issue.getStatus() == IssueStatus.REJECTED) {
                issue.setStatus(IssueStatus.ASSIGNED);
            } else {
                issue.setStatus(IssueStatus.ASSIGNED);
            }
        }
        // Clear escalation data if reassigning after escalation
        if (issue.getStatus() == IssueStatus.ASSIGNED) {
            // Only clear if this is a reassignment after escalation
            if (issue.getEscalationReason() != null) {
                // Keep escalation history but reset status for new worker
            }
        }

        Issue savedIssue = issueRepository.save(issue);
        
        // Record timeline event
        addTimelineEvent(savedIssue, "Worker Assigned", currentUser.getFullName(), currentUser.getRole().name(),
                        "Assigned Worker: " + worker.getFullName());
        
        // Create notifications
        notificationService.notifyTaskAssigned(worker.getId(), savedIssue.getIssueId(), savedIssue.getTitle());
        
        return toIssueResponse(savedIssue);
    }

    public IssueResponse updateAuthorityIssueStatus(Long issueId, UpdateStatusRequest request) {
        User currentUser = getCurrentUser();

        if (currentUser.getRole() != Role.AUTHORITY) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied: only authorities can verify or reject completed issues");
        }

        Issue issue = issueRepository.findById(issueId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Issue not found"));

        if (issue.getStatus() == IssueStatus.VERIFIED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This issue has already been verified and closed. No further modifications are allowed.");
        }

        if (issue.getStatus() != IssueStatus.COMPLETED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Invalid status transition: only completed issues can be verified or rejected");
        }

        IssueStatus newStatus;
        try {
            newStatus = IssueStatus.valueOf(request.getStatus().toUpperCase());
        } catch (IllegalArgumentException | NullPointerException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid status value");
        }

        if (newStatus != IssueStatus.VERIFIED && newStatus != IssueStatus.REJECTED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid status: authority can only verify or reject completed issues");
        }

        if (newStatus == IssueStatus.REJECTED) {
            if (request.getRejectionReason() == null || request.getRejectionReason().trim().isEmpty()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Rejection reason is required when rejecting work");
            }
            issue.setRejectionReason(request.getRejectionReason());
        } else {
            issue.setRejectionReason(null);
        }

        issue.setStatus(newStatus);
        Issue savedIssue = issueRepository.save(issue);
        
        // Record timeline event
        String eventName = newStatus == IssueStatus.VERIFIED ? "Authority Verified Issue" : "Authority Rejected Issue";
        String description = newStatus == IssueStatus.VERIFIED ? "Issue verified" : "Issue rejected: " + request.getRejectionReason();
        addTimelineEvent(savedIssue, eventName, currentUser.getFullName(), currentUser.getRole().name(), description);
        
        // Create notifications
        if (newStatus == IssueStatus.VERIFIED) {
            notificationService.notifyIssueVerified(savedIssue.getReportedBy().getId(),
                savedIssue.getAssignedWorker() != null ? savedIssue.getAssignedWorker().getId() : null,
                savedIssue.getIssueId(), savedIssue.getTitle());
        } else if (newStatus == IssueStatus.REJECTED) {
            notificationService.notifyIssueRejected(savedIssue.getReportedBy().getId(),
                savedIssue.getAssignedWorker() != null ? savedIssue.getAssignedWorker().getId() : null,
                savedIssue.getIssueId(), savedIssue.getTitle());
        }
        
        return toIssueResponse(savedIssue);
    }

    public IssueResponse completeIssueTask(Long issueId, CompleteWorkRequest request) {
        User currentUser = getCurrentUser();

        if (currentUser.getRole() != Role.WORKER) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied: only workers can complete tasks");
        }

        Issue issue = issueRepository.findById(issueId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Issue not found"));

        checkIssueNotVerified(issue);

        if (issue.getAssignedWorker() == null || !issue.getAssignedWorker().getId().equals(currentUser.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied: issue is not assigned to you");
        }

        if (issue.getStatus() != IssueStatus.IN_PROGRESS) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Invalid status transition: can only complete tasks that are IN_PROGRESS");
        }

        if (request.getCompletionComment() == null || request.getCompletionComment().trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Completion comment is required");
        }

        issue.setCompletionComment(request.getCompletionComment());
        issue.setCompletionImages(request.getCompletionImages());
        issue.setStatus(IssueStatus.COMPLETED);

        Issue savedIssue = issueRepository.save(issue);
        
        // Record timeline events
        if (request.getCompletionImages() != null && !request.getCompletionImages().trim().isEmpty()) {
            int imageCount = request.getCompletionImages().split(",").length;
            addTimelineEvent(savedIssue, "Worker Uploaded Completion Images", currentUser.getFullName(), currentUser.getRole().name(),
                            "Uploaded " + imageCount + " completion image(s)");
        }
        addTimelineEvent(savedIssue, "Worker Submitted Completion Comment", currentUser.getFullName(), currentUser.getRole().name(),
                        "Comment: " + request.getCompletionComment());
        
        // Create notifications
        notificationService.notifyWorkerCompleted(savedIssue.getReportedBy().getId(),
            null, // TODO: Get authority user ID
            savedIssue.getAssignedOfficer() != null ? savedIssue.getAssignedOfficer().getId() : null,
            savedIssue.getIssueId(), savedIssue.getTitle());
        
        return toIssueResponse(savedIssue);
    }

    public IssueResponse escalateIssueTask(Long issueId, EscalateWorkRequest request) {
        User currentUser = getCurrentUser();

        if (currentUser.getRole() != Role.WORKER) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied: only workers can report problems");
        }

        Issue issue = issueRepository.findById(issueId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Issue not found"));

        checkIssueNotVerified(issue);

        if (issue.getAssignedWorker() == null || !issue.getAssignedWorker().getId().equals(currentUser.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied: issue is not assigned to you");
        }

        if (issue.getStatus() != IssueStatus.IN_PROGRESS) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Invalid status transition: can only report problems for tasks that are IN_PROGRESS");
        }

        if (request.getEscalationReason() == null || request.getEscalationReason().trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Escalation reason / description is required");
        }

        issue.setEscalationReason(request.getEscalationReason());
        issue.setEscalationImages(request.getEscalationImages());
        issue.setStatus(IssueStatus.ESCALATED);

        Issue savedIssue = issueRepository.save(issue);
        
        // Record timeline event
        addTimelineEvent(savedIssue, "Worker Requested Escalation", currentUser.getFullName(), currentUser.getRole().name(),
                        "Reason: " + request.getEscalationReason());
        
        // Create notifications
        // Notify all Authority users about escalation
        List<User> authorityUsers = userRepository.findByRole(Role.AUTHORITY);
        for (User authority : authorityUsers) {
            notificationService.notifyEscalationSubmitted(authority.getId(),
                savedIssue.getAssignedOfficer() != null ? savedIssue.getAssignedOfficer().getId() : null,
                savedIssue.getIssueId(), savedIssue.getTitle());
        }
        
        return toIssueResponse(savedIssue);
    }

    public IssueResponse submitCitizenRating(Long issueId, SubmitRatingRequest request) {
        User currentUser = getCurrentUser();

        if (currentUser.getRole() != Role.CITIZEN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied: only the original citizen can submit a rating");
        }

        Issue issue = issueRepository.findById(issueId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Issue not found"));

        if (!issue.getReportedBy().getId().equals(currentUser.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied: you can only rate your own issue");
        }

        // Rating is only allowed after the issue is VERIFIED by authority
        if (issue.getStatus() != IssueStatus.VERIFIED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                "Rating is only allowed after the work has been verified by the authority");
        }

        if (issue.getCitizenRatedBy() != null || issue.getCitizenRating() != null) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "You have already submitted a rating for this issue");
        }

        Integer ratingValue = request != null ? request.getRating() : null;
        String commentValue = request != null && request.getComment() != null ? request.getComment().trim() : null;
        if (ratingValue == null || ratingValue < 1 || ratingValue > 5) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Rating must be between 1 and 5");
        }

        issue.setCitizenRating(ratingValue);
        issue.setCitizenRatingComment(commentValue);
        issue.setCitizenRatedBy(currentUser);
        issue.setCitizenRatedAt(LocalDateTime.now());

        Issue savedIssue = issueRepository.save(issue);
        
        // Record timeline event
        String description = "Rated " + ratingValue + " stars";
        if (commentValue != null && !commentValue.isEmpty()) {
            description += ": " + commentValue;
        }
        addTimelineEvent(savedIssue, "Citizen Submitted Rating", currentUser.getFullName(), currentUser.getRole().name(), description);
        
        // Create notifications
        // Notify all Authority users about citizen rating
        List<User> authorityUsers = userRepository.findByRole(Role.AUTHORITY);
        for (User authority : authorityUsers) {
            notificationService.notifyCitizenRated(authority.getId(), savedIssue.getIssueId(), savedIssue.getTitle());
        }
        
        return toIssueResponse(savedIssue);
    }

    public List<IssueTimelineResponse> getIssueTimeline(Long issueId) {
        User currentUser = getCurrentUser();
        Issue issue = issueRepository.findById(issueId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Issue not found"));

        // Access control: users can only view timeline of issues they have access to
        if (currentUser.getRole() == Role.AUTHORITY) {
            // Authority can see all issues
        } else if (currentUser.getRole() == Role.OFFICER) {
            if (issue.getAssignedOfficer() == null || !issue.getAssignedOfficer().getId().equals(currentUser.getId())) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied: issue is not assigned to you");
            }
        } else if (currentUser.getRole() == Role.WORKER) {
            if (issue.getAssignedWorker() == null || !issue.getAssignedWorker().getId().equals(currentUser.getId())) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied: issue is not assigned to you");
            }
        } else if (!issue.getReportedBy().getId().equals(currentUser.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied");
        }

        return issueTimelineRepository.findByIssueOrderByTimestampAsc(issue)
                .stream()
                .map(t -> new IssueTimelineResponse(
                    t.getId(),
                    t.getEventName(),
                    t.getUserName(),
                    t.getUserRole(),
                    t.getTimestamp(),
                    t.getDescription()
                ))
                .collect(Collectors.toList());
    }

    public DashboardStatsResponse getDashboardStats() {
        User currentUser = getCurrentUser();
        if (currentUser.getRole() != Role.AUTHORITY) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied: only authorities can view dashboard stats");
        }

        List<Issue> allIssues = issueRepository.findAll();
        LocalDateTime now = LocalDateTime.now();

        // Count active issues (not VERIFIED)
        long totalActiveIssues = allIssues.stream()
                .filter(issue -> issue.getStatus() != IssueStatus.VERIFIED)
                .count();

        // Count overdue issues
        long totalOverdueIssues = allIssues.stream()
                .filter(issue -> issue.getStatus() != IssueStatus.VERIFIED)
                .filter(issue -> issue.getDeadline() != null && now.isAfter(issue.getDeadline()))
                .count();

        // Count verified issues
        long totalVerifiedIssues = allIssues.stream()
                .filter(issue -> issue.getStatus() == IssueStatus.VERIFIED)
                .count();

        // Calculate average resolution time (in days)
        double averageResolutionTimeDays = allIssues.stream()
                .filter(issue -> issue.getStatus() == IssueStatus.VERIFIED && issue.getCreatedAt() != null && issue.getUpdatedAt() != null)
                .mapToDouble(issue -> java.time.Duration.between(issue.getCreatedAt(), issue.getUpdatedAt()).toDays())
                .average()
                .orElse(0.0);

        return new DashboardStatsResponse(totalActiveIssues, totalOverdueIssues, totalVerifiedIssues, averageResolutionTimeDays);
    }

    private IssueResponse toIssueResponse(Issue issue) {
        Long assignedOfficerId = issue.getAssignedOfficer() != null ? issue.getAssignedOfficer().getId() : null;
        Long assignedWorkerId = issue.getAssignedWorker() != null ? issue.getAssignedWorker().getId() : null;

        // Populate contact details from related users
        String officerName = null;
        String officerEmail = null;
        String officerPhone = null;
        String officerDistrict = null;
        String officerArea = null;
        if (issue.getAssignedOfficer() != null) {
            officerName = issue.getAssignedOfficer().getFullName();
            officerEmail = issue.getAssignedOfficer().getEmail();
            officerPhone = issue.getAssignedOfficer().getPhone();
            officerDistrict = issue.getAssignedOfficer().getDistrict();
            officerArea = issue.getAssignedOfficer().getArea();
        }

        String workerName = null;
        String workerEmail = null;
        String workerPhone = null;
        String workerDistrict = null;
        String workerArea = null;
        if (issue.getAssignedWorker() != null) {
            workerName = issue.getAssignedWorker().getFullName();
            workerEmail = issue.getAssignedWorker().getEmail();
            workerPhone = issue.getAssignedWorker().getPhone();
            workerDistrict = issue.getAssignedWorker().getDistrict();
            workerArea = issue.getAssignedWorker().getArea();
        }

        String reportedByName = null;
        String reportedByEmail = null;
        String reportedByPhone = null;
        if (issue.getReportedBy() != null) {
            reportedByName = issue.getReportedBy().getFullName();
            reportedByEmail = issue.getReportedBy().getEmail();
            reportedByPhone = issue.getReportedBy().getPhone();
        }

        String authorityName = null;
        String authorityEmail = null;
        String authorityPhone = null;
        String authorityDistrict = null;
        String authorityArea = null;
        if (issue.getAssignedAuthority() != null) {
            authorityName = issue.getAssignedAuthority().getFullName();
            authorityEmail = issue.getAssignedAuthority().getEmail();
            authorityPhone = issue.getAssignedAuthority().getPhone();
            authorityDistrict = issue.getAssignedAuthority().getDistrict();
            authorityArea = issue.getAssignedAuthority().getArea();
        } else {
            // Fallback: Get first Authority user if no specific Authority assigned
            List<User> authorities = userRepository.findByRole(Role.AUTHORITY);
            if (!authorities.isEmpty()) {
                User defaultAuthority = authorities.get(0);
                authorityName = defaultAuthority.getFullName();
                authorityEmail = defaultAuthority.getEmail();
                authorityPhone = defaultAuthority.getPhone();
                authorityDistrict = defaultAuthority.getDistrict();
                authorityArea = defaultAuthority.getArea();
            }
        }

        IssueResponse response = new IssueResponse(
                issue.getIssueId(),
                issue.getTitle(),
                issue.getDescription(),
                issue.getCategory(),
                issue.getLocation(),
                issue.getDistrict(),
                issue.getArea(),
                issue.getPriority().name(),
                issue.getStatus().name(),
                issue.getDeadline(),
                issue.getCreatedAt(),
                issue.getUpdatedAt(),
                issue.getReportedBy().getId(),
                assignedOfficerId,
                assignedWorkerId,
                issue.getCitizenImages(),
                issue.getCompletionComment(),
                issue.getCompletionImages(),
                issue.getEscalationReason(),
                issue.getEscalationImages(),
                issue.getRejectionReason(),
                issue.getCitizenRating(),
                issue.getCitizenRatingComment(),
                issue.getCitizenRatedBy() != null ? issue.getCitizenRatedBy().getId() : null,
                issue.getCitizenRatedAt()
        );

        response.setOfficerName(officerName);
        response.setOfficerEmail(officerEmail);
        response.setOfficerPhone(officerPhone);
        response.setOfficerDistrict(officerDistrict);
        response.setOfficerArea(officerArea);
        response.setWorkerName(workerName);
        response.setWorkerEmail(workerEmail);
        response.setWorkerPhone(workerPhone);
        response.setWorkerDistrict(workerDistrict);
        response.setWorkerArea(workerArea);
        response.setReportedByName(reportedByName);
        response.setReportedByEmail(reportedByEmail);
        response.setReportedByPhone(reportedByPhone);
        response.setAuthorityName(authorityName);
        response.setAuthorityEmail(authorityEmail);
        response.setAuthorityPhone(authorityPhone);
        response.setAuthorityDistrict(authorityDistrict);
        response.setAuthorityArea(authorityArea);
        response.setSlaStatus(calculateSLAStatus(issue));
        
        // Check and record SLA breach if applicable
        checkAndRecordSLABreach(issue);

        return response;
    }
}