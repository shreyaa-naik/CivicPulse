package com.civicpulse.backend.service;

import com.civicpulse.backend.dto.SubmitRatingRequest;
import com.civicpulse.backend.entity.Issue;
import com.civicpulse.backend.entity.IssueStatus;
import com.civicpulse.backend.entity.Role;
import com.civicpulse.backend.entity.User;
import com.civicpulse.backend.repository.IssueRepository;
import com.civicpulse.backend.repository.UserRepository;
import com.civicpulse.backend.repository.IssueTimelineRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class IssueServiceRatingTest {

    @Mock
    private IssueRepository issueRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private IssueTimelineRepository issueTimelineRepository;

    @Mock
    private NotificationService notificationService;

    private IssueService issueService;

    @BeforeEach
    void setUp() {
        issueService = new IssueService(issueRepository, userRepository, issueTimelineRepository, notificationService);
    }

    @Test
    void rejectDuplicateCitizenRatingForVerifiedIssue() {
        User citizen = new User();
        citizen.setId(10L);
        citizen.setRole(Role.CITIZEN);
        citizen.setEmail("citizen@example.com");

        Issue issue = new Issue();
        issue.setIssueId(5L);
        issue.setReportedBy(citizen);
        issue.setStatus(IssueStatus.VERIFIED);
        issue.setCitizenRatedBy(citizen);
        issue.setCitizenRating(5);

        when(issueRepository.findById(5L)).thenReturn(Optional.of(issue));
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(citizen, null));

        SubmitRatingRequest request = new SubmitRatingRequest();
        request.setRating(4);
        request.setComment("Already rated");

        assertThrows(RuntimeException.class, () -> issueService.submitCitizenRating(5L, request));
    }
}
