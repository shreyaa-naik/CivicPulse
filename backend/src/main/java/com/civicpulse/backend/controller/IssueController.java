package com.civicpulse.backend.controller;

import com.civicpulse.backend.dto.AssignOfficerRequest;
import com.civicpulse.backend.dto.AssignWorkerRequest;
import com.civicpulse.backend.dto.CreateIssueRequest;
import com.civicpulse.backend.dto.IssueResponse;
import com.civicpulse.backend.dto.UpdateStatusRequest;
import com.civicpulse.backend.dto.CompleteWorkRequest;
import com.civicpulse.backend.dto.EscalateWorkRequest;
import com.civicpulse.backend.dto.SubmitRatingRequest;
import com.civicpulse.backend.dto.IssueTimelineResponse;
import com.civicpulse.backend.dto.DashboardStatsResponse;
import com.civicpulse.backend.service.IssueService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/issues")
public class IssueController {

    private final IssueService issueService;

    public IssueController(IssueService issueService) {
        this.issueService = issueService;
    }

    @PostMapping
    public ResponseEntity<IssueResponse> createIssue(@RequestBody CreateIssueRequest request) {
        IssueResponse issueResponse = issueService.createIssue(request);
        return new ResponseEntity<>(issueResponse, HttpStatus.CREATED);
    }

    @GetMapping("/my")
    public ResponseEntity<List<IssueResponse>> getMyIssues() {
        List<IssueResponse> issues = issueService.getMyIssues();
        return ResponseEntity.ok(issues);
    }

    /**
     * Returns issues assigned to the currently authenticated Officer.
     * Only accessible by authenticated users (JWT required); the service
     * layer filters by the logged-in user so a non-officer will receive an
     * empty list rather than an error.
     */
    @GetMapping("/assigned")
    public ResponseEntity<List<IssueResponse>> getAssignedIssues() {
        List<IssueResponse> issues = issueService.getAssignedToMeIssues();
        return ResponseEntity.ok(issues);
    }

    @GetMapping("/worker")
    public ResponseEntity<List<IssueResponse>> getWorkerIssues() {
        List<IssueResponse> issues = issueService.getWorkerIssues();
        return ResponseEntity.ok(issues);
    }

    @PutMapping("/{issueId}/worker-status")
    public ResponseEntity<IssueResponse> updateWorkerStatus(
            @PathVariable Long issueId,
            @RequestBody UpdateStatusRequest request) {
        IssueResponse response = issueService.updateWorkerIssueStatus(issueId, request.getStatus());
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{issueId}/authority-status")
    public ResponseEntity<IssueResponse> updateAuthorityStatus(
            @PathVariable Long issueId,
            @RequestBody UpdateStatusRequest request) {
        IssueResponse response = issueService.updateAuthorityIssueStatus(issueId, request);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{issueId}/complete")
    public ResponseEntity<IssueResponse> completeIssue(
            @PathVariable Long issueId,
            @RequestBody CompleteWorkRequest request) {
        IssueResponse response = issueService.completeIssueTask(issueId, request);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{issueId}/escalate")
    public ResponseEntity<IssueResponse> escalateIssue(
            @PathVariable Long issueId,
            @RequestBody EscalateWorkRequest request) {
        IssueResponse response = issueService.escalateIssueTask(issueId, request);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{issueId}/rating")
    public ResponseEntity<IssueResponse> submitCitizenRating(
            @PathVariable Long issueId,
            @RequestBody SubmitRatingRequest request) {
        IssueResponse response = issueService.submitCitizenRating(issueId, request);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/all")
    public ResponseEntity<List<IssueResponse>> getAllIssues() {
        List<IssueResponse> issues = issueService.getAllIssues();
        return ResponseEntity.ok(issues);
    }

    @GetMapping("/{issueId}")
    public ResponseEntity<IssueResponse> getIssueById(@PathVariable Long issueId) {
        IssueResponse issue = issueService.getIssueById(issueId);
        return ResponseEntity.ok(issue);
    }

    @PutMapping("/{issueId}")
    public ResponseEntity<IssueResponse> updateIssue(
            @PathVariable Long issueId,
            @RequestBody CreateIssueRequest request) {
        IssueResponse updatedIssue = issueService.updateIssue(issueId, request);
        return ResponseEntity.ok(updatedIssue);
    }

    @DeleteMapping("/{issueId}")
    public ResponseEntity<Void> deleteIssue(@PathVariable Long issueId) {
        issueService.deleteIssue(issueId);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/assign-officer")
    public ResponseEntity<IssueResponse> assignOfficer(@RequestBody AssignOfficerRequest request) {
        IssueResponse response = issueService.assignOfficer(request);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/assign-worker")
    public ResponseEntity<IssueResponse> assignWorker(@RequestBody AssignWorkerRequest request) {
        IssueResponse response = issueService.assignWorker(request);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{issueId}/timeline")
    public ResponseEntity<List<IssueTimelineResponse>> getIssueTimeline(@PathVariable Long issueId) {
        List<IssueTimelineResponse> timeline = issueService.getIssueTimeline(issueId);
        return ResponseEntity.ok(timeline);
    }

    @GetMapping("/dashboard-stats")
    public ResponseEntity<DashboardStatsResponse> getDashboardStats() {
        DashboardStatsResponse stats = issueService.getDashboardStats();
        return ResponseEntity.ok(stats);
    }
}
