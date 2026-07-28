package com.civicpulse.backend.repository;

import com.civicpulse.backend.entity.Issue;
import com.civicpulse.backend.entity.IssueStatus;
import com.civicpulse.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface IssueRepository extends JpaRepository<Issue, Long> {

    List<Issue> findByReportedBy(User reportedBy);

    List<Issue> findByAssignedOfficer(User assignedOfficer);

    List<Issue> findByAssignedWorker(User assignedWorker);

    List<Issue> findByAssignedWorkerAndStatusNot(User assignedWorker, IssueStatus status);

    List<Issue> findByAssignedWorkerAndStatus(User assignedWorker, IssueStatus status);
}

