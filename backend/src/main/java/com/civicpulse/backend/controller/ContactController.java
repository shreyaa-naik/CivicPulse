package com.civicpulse.backend.controller;

import com.civicpulse.backend.dto.ContactResponse;
import com.civicpulse.backend.entity.Issue;
import com.civicpulse.backend.entity.User;
import com.civicpulse.backend.repository.IssueRepository;
import com.civicpulse.backend.repository.UserRepository;
import com.civicpulse.backend.entity.Role;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/contacts")
public class ContactController {

    private final IssueRepository issueRepository;
    private final UserRepository userRepository;

    public ContactController(IssueRepository issueRepository, UserRepository userRepository) {
        this.issueRepository = issueRepository;
        this.userRepository = userRepository;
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

    /**
     * AUTHORITY → OFFICER
     * Authority can view the Officer's contact details for a specific issue.
     * Authority must be authenticated. The issue must exist and have an assigned officer.
     */
    @GetMapping("/issue/{issueId}/officer")
    public ResponseEntity<ContactResponse> getOfficerContact(@PathVariable Long issueId) {
        User currentUser = getCurrentUser();

        if (currentUser.getRole() != Role.AUTHORITY) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied: only AUTHORITY can view officer contacts");
        }

        Issue issue = issueRepository.findById(issueId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Issue not found"));

        User officer = issue.getAssignedOfficer();
        if (officer == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "No officer assigned to this issue");
        }

        ContactResponse response = new ContactResponse(
                officer.getId(),
                officer.getFullName(),
                officer.getEmail(),
                officer.getPhone(),
                officer.getRole().name()
        );

        return ResponseEntity.ok(response);
    }

    /**
     * OFFICER → WORKER
     * Officer can view the Worker's contact details for a specific issue.
     * The issue must be assigned to the authenticated officer and have an assigned worker.
     */
    @GetMapping("/issue/{issueId}/worker")
    public ResponseEntity<ContactResponse> getWorkerContact(@PathVariable Long issueId) {
        User currentUser = getCurrentUser();

        if (currentUser.getRole() != Role.OFFICER) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied: only OFFICER can view worker contacts");
        }

        Issue issue = issueRepository.findById(issueId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Issue not found"));

        // Validate that this issue is assigned to the current officer
        if (issue.getAssignedOfficer() == null || !issue.getAssignedOfficer().getId().equals(currentUser.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied: issue is not assigned to you");
        }

        User worker = issue.getAssignedWorker();
        if (worker == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "No worker assigned to this issue");
        }

        ContactResponse response = new ContactResponse(
                worker.getId(),
                worker.getFullName(),
                worker.getEmail(),
                worker.getPhone(),
                worker.getRole().name()
        );

        return ResponseEntity.ok(response);
    }

    /**
     * WORKER → CITIZEN
     * Worker can view the Citizen's contact details for a specific issue.
     * The issue must be assigned to the authenticated worker.
     * Returns the citizen who originally reported the issue.
     */
    @GetMapping("/issue/{issueId}/citizen")
    public ResponseEntity<ContactResponse> getCitizenContact(@PathVariable Long issueId) {
        User currentUser = getCurrentUser();

        if (currentUser.getRole() != Role.WORKER) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied: only WORKER can view citizen contacts");
        }

        Issue issue = issueRepository.findById(issueId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Issue not found"));

        // Validate that this issue is assigned to the current worker
        if (issue.getAssignedWorker() == null || !issue.getAssignedWorker().getId().equals(currentUser.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied: issue is not assigned to you");
        }

        // The citizen is the user who reported the issue
        User citizen = issue.getReportedBy();
        if (citizen == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Citizen information not available for this issue");
        }

        ContactResponse response = new ContactResponse(
                citizen.getId(),
                citizen.getFullName(),
                citizen.getEmail(),
                citizen.getPhone(),
                citizen.getRole().name()
        );

        return ResponseEntity.ok(response);
    }
}