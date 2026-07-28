package com.civicpulse.backend.repository;

import com.civicpulse.backend.entity.Issue;
import com.civicpulse.backend.entity.IssueTimeline;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface IssueTimelineRepository extends JpaRepository<IssueTimeline, Long> {
    List<IssueTimeline> findByIssueOrderByTimestampAsc(Issue issue);
    
    void deleteByIssue(Issue issue);
}
