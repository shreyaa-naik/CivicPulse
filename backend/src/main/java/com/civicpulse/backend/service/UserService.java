package com.civicpulse.backend.service;

import com.civicpulse.backend.dto.LoginRequest;
import com.civicpulse.backend.dto.RegisterRequest;
import com.civicpulse.backend.dto.UpdateProfileRequest;
import com.civicpulse.backend.dto.UserResponse;
import com.civicpulse.backend.dto.UserWithMatchResponse;
import com.civicpulse.backend.dto.WorkerDetailResponse;
import com.civicpulse.backend.entity.IssueStatus;
import com.civicpulse.backend.entity.Role;
import com.civicpulse.backend.entity.User;
import com.civicpulse.backend.entity.UserStatus;
import com.civicpulse.backend.repository.IssueRepository;
import com.civicpulse.backend.repository.UserRepository;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final IssueRepository issueRepository;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder, IssueRepository issueRepository) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.issueRepository = issueRepository;
    }

    public Optional<User> findByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    public boolean emailExists(String email) {
        return userRepository.existsByEmail(email);
    }

    public List<UserResponse> getUsersByRole(String roleName) {
        Role role = Role.valueOf(roleName.toUpperCase());
        return userRepository.findByRole(role)
                .stream()
                .map(u -> new UserResponse(u.getId(), u.getFullName(), u.getEmail(), u.getRole().name()))
                .collect(Collectors.toList());
    }

    public User registerUser(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already registered");
        }

        // For CITIZEN registration, district and area are required
        if (request.getRole() == null || request.getRole().equalsIgnoreCase("CITIZEN")) {
            if (request.getDistrict() == null || request.getDistrict().trim().isEmpty()) {
                throw new RuntimeException("District is required for citizens");
            }
            if (request.getArea() == null || request.getArea().trim().isEmpty()) {
                throw new RuntimeException("Area is required for citizens");
            }
        }

        String hashedPassword = passwordEncoder.encode(request.getPassword());

        User user = new User();
        user.setFullName(request.getFullName());
        user.setEmail(request.getEmail());
        user.setPassword(hashedPassword);
        user.setPhone(request.getPhone());
        
        // Set role, default to CITIZEN if not specified
        if (request.getRole() != null && !request.getRole().trim().isEmpty()) {
            user.setRole(Role.valueOf(request.getRole().toUpperCase()));
        } else {
            user.setRole(Role.CITIZEN);
        }
        
        // Set district and area based on role
        if (user.getRole() == Role.AUTHORITY) {
            // Authority has no district or area
            user.setDistrict(null);
            user.setArea(null);
        } else if (user.getRole() == Role.OFFICER) {
            // Officer must have district, no area
            if (request.getDistrict() == null || request.getDistrict().trim().isEmpty()) {
                throw new RuntimeException("District is required for officers");
            }
            user.setDistrict(request.getDistrict().trim());
            user.setArea(null);
        } else if (user.getRole() == Role.WORKER) {
            // Worker must have both district and area
            if (request.getDistrict() == null || request.getDistrict().trim().isEmpty()) {
                throw new RuntimeException("District is required for workers");
            }
            if (request.getArea() == null || request.getArea().trim().isEmpty()) {
                throw new RuntimeException("Area is required for workers");
            }
            user.setDistrict(request.getDistrict().trim());
            user.setArea(request.getArea().trim());
        } else {
            // CITIZEN
            user.setDistrict(request.getDistrict().trim());
            user.setArea(request.getArea().trim());
        }
        
        user.setStatus(UserStatus.ACTIVE);

        return userRepository.save(user);
    }

    /**
     * Create an Officer (Authority only)
     * Authority can create Officers with a specific District
     * Officers will have District (REQUIRED) and Area (NULL)
     */
    public User createOfficer(String fullName, String email, String password, String phone, String district) {
        if (userRepository.existsByEmail(email)) {
            throw new RuntimeException("Email already registered");
        }
        if (district == null || district.trim().isEmpty()) {
            throw new RuntimeException("District is required for officers");
        }

        String hashedPassword = passwordEncoder.encode(password);

        User officer = new User();
        officer.setFullName(fullName);
        officer.setEmail(email);
        officer.setPassword(hashedPassword);
        officer.setPhone(phone);
        officer.setDistrict(district.trim());
        officer.setArea(null); // Officers have no area
        officer.setRole(Role.OFFICER);
        officer.setStatus(UserStatus.ACTIVE);

        return userRepository.save(officer);
    }

    /**
     * Create a Worker (Officer only)
     * Officer can create Workers only in their own District
     * Workers will have District (auto-filled from Officer) and Area (selected by Officer)
     */
    public User createWorker(String fullName, String email, String password, String phone, String district, String area) {
        if (userRepository.existsByEmail(email)) {
            throw new RuntimeException("Email already registered");
        }
        if (district == null || district.trim().isEmpty()) {
            throw new RuntimeException("District is required for workers");
        }
        if (area == null || area.trim().isEmpty()) {
            throw new RuntimeException("Area is required for workers");
        }

        String hashedPassword = passwordEncoder.encode(password);

        User worker = new User();
        worker.setFullName(fullName);
        worker.setEmail(email);
        worker.setPassword(hashedPassword);
        worker.setPhone(phone);
        worker.setDistrict(district.trim());
        worker.setArea(area.trim());
        worker.setRole(Role.WORKER);
        worker.setStatus(UserStatus.ACTIVE);

        return userRepository.save(worker);
    }

    /**
     * Get the current authenticated user
     */
    public User getCurrentUser() {
        org.springframework.security.core.Authentication authentication = 
            org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new RuntimeException("No authenticated user found");
        }
        
        // The authentication principal is the User object itself (set in JwtAuthenticationFilter)
        Object principal = authentication.getPrincipal();
        if (principal instanceof User) {
            return (User) principal;
        }
        
        // Fallback: try to get by email if principal is a String
        if (principal instanceof String) {
            String email = (String) principal;
            return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        }
        
        throw new RuntimeException("Unable to extract user from authentication context");
    }

    /**
     * Get all users (for validation)
     */
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    /**
     * Get Workers filtered by District
     * Returns only Workers belonging to the specified District
     */
    public List<com.civicpulse.backend.dto.WorkerDetailResponse> getWorkersByDistrict(String district) {
        List<User> workers = userRepository.findByRoleAndDistrict(com.civicpulse.backend.entity.Role.WORKER, district);
        return workers.stream()
            .map(worker -> {
                com.civicpulse.backend.dto.WorkerDetailResponse response = new com.civicpulse.backend.dto.WorkerDetailResponse();
                response.setId(worker.getId());
                response.setFullName(worker.getFullName());
                response.setEmail(worker.getEmail());
                response.setPhone(worker.getPhone());
                response.setDistrict(worker.getDistrict());
                response.setArea(worker.getArea());
                response.setStatus(worker.getStatus().name());
                response.setAverageRating(0.0); // Default value - can be enhanced later
                response.setActiveTaskCount(0); // Default value - can be enhanced later
                return response;
            })
            .collect(java.util.stream.Collectors.toList());
    }

    public User loginUser(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid email or password");
        }

        return user;
    }

    /**
     * Update user profile information
     */
    public User updateUserProfile(UpdateProfileRequest request) {
        // Find user by email from request instead of using authentication
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found with email: " + request.getEmail()));
        
        if (request.getFullName() != null && !request.getFullName().trim().isEmpty()) {
            user.setFullName(request.getFullName().trim());
        }
        
        if (request.getPhone() != null) {
            user.setPhone(request.getPhone().trim());
        }
        
        // Update district and area based on user role
        if (user.getRole() == Role.CITIZEN) {
            if (request.getDistrict() != null && !request.getDistrict().trim().isEmpty()) {
                user.setDistrict(request.getDistrict().trim());
            }
            if (request.getArea() != null && !request.getArea().trim().isEmpty()) {
                user.setArea(request.getArea().trim());
            }
        } else if (user.getRole() == Role.OFFICER) {
            if (request.getDistrict() != null && !request.getDistrict().trim().isEmpty()) {
                user.setDistrict(request.getDistrict().trim());
            }
            // Officers cannot change their area
        } else if (user.getRole() == Role.WORKER) {
            if (request.getDistrict() != null && !request.getDistrict().trim().isEmpty()) {
                user.setDistrict(request.getDistrict().trim());
            }
            if (request.getArea() != null && !request.getArea().trim().isEmpty()) {
                user.setArea(request.getArea().trim());
            }
        }
        
        return userRepository.save(user);
    }

    /**
     * Returns Officers sorted by area match with the given issue location.
     * Priority: Same District + Same Area > Same District + Different Area > Different District
     */
    public List<UserWithMatchResponse> getOfficersByArea(String district, String area) {
        List<User> officers = userRepository.findByRole(Role.OFFICER);
        return sortUsersByAreaMatch(officers, district, area);
    }

    /**
     * Returns Workers sorted by area match with the given issue location.
     * Priority: Same District + Same Area > Same District + Different Area > Different District
     */
    public List<UserWithMatchResponse> getWorkersByArea(String district, String area) {
        List<User> workers = userRepository.findByRole(Role.WORKER);
        return sortUsersByAreaMatch(workers, district, area);
    }

    /**
     * Returns Workers with detailed information for Officer assignment.
     * Includes: name, email, phone, district, area, status, average rating, active task count, availability
     * Sorted by: District match > Area match > Lower active task count > Higher average rating
     */
    public List<WorkerDetailResponse> getWorkersWithDetails(String issueDistrict, String issueArea) {
        List<User> workers = userRepository.findByRole(Role.WORKER);
        List<WorkerDetailResponse> responses = new ArrayList<>();

        for (User worker : workers) {
            // Calculate active task count (issues not VERIFIED)
            int activeTaskCount = issueRepository.findByAssignedWorkerAndStatusNot(worker, IssueStatus.VERIFIED).size();

            // Calculate average rating from completed (VERIFIED) issues
            List<com.civicpulse.backend.entity.Issue> completedIssues = 
                issueRepository.findByAssignedWorkerAndStatus(worker, IssueStatus.VERIFIED);
            
            Double averageRating = completedIssues.stream()
                .filter(issue -> issue.getCitizenRating() != null)
                .mapToDouble(com.civicpulse.backend.entity.Issue::getCitizenRating)
                .average()
                .orElse(Double.NaN);
            
            if (averageRating.isNaN()) {
                averageRating = null;
            }

            // Determine availability
            String availability = activeTaskCount >= 3 ? "BUSY" : "AVAILABLE";

            // Determine match type
            String matchType = determineMatchType(worker.getDistrict(), worker.getArea(), issueDistrict, issueArea);

            responses.add(new WorkerDetailResponse(
                worker.getId(),
                worker.getFullName(),
                worker.getEmail(),
                worker.getPhone(),
                worker.getDistrict(),
                worker.getArea(),
                worker.getStatus().name(),
                averageRating,
                activeTaskCount,
                availability,
                matchType,
                false // recommended flag set after sorting
            ));
        }

        // Sort by: District match > Area match > Lower active task count > Higher average rating
        responses.sort(Comparator
            .comparing((WorkerDetailResponse w) -> {
                switch (w.getMatchType()) {
                    case "BEST_MATCH": return 0;
                    case "SAME_DISTRICT": return 1;
                    case "DIFFERENT_DISTRICT": return 2;
                    default: return 3;
                }
            })
            .thenComparing(WorkerDetailResponse::getActiveTaskCount)
            .thenComparing(WorkerDetailResponse::getAverageRating, Comparator.nullsLast(Comparator.reverseOrder()))
            .thenComparing(WorkerDetailResponse::getFullName)
        );

        // Mark the first worker as recommended if list is not empty
        if (!responses.isEmpty()) {
            responses.get(0).setRecommended(true);
        }

        return responses;
    }

    /**
     * Sorts users by area match priority:
     * 1. Same District + Same Area (BEST_MATCH)
     * 2. Same District + Different Area (SAME_DISTRICT)
     * 3. Different District (DIFFERENT_DISTRICT)
     */
    private List<UserWithMatchResponse> sortUsersByAreaMatch(List<User> users, String issueDistrict, String issueArea) {
        List<UserWithMatchResponse> responses = new ArrayList<>();

        for (User user : users) {
            String matchType = determineMatchType(user.getDistrict(), user.getArea(), issueDistrict, issueArea);
            responses.add(new UserWithMatchResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole().name(),
                user.getDistrict(),
                user.getArea(),
                matchType
            ));
        }

        // Sort by match priority
        responses.sort(Comparator
            .comparing((UserWithMatchResponse u) -> {
                switch (u.getMatchType()) {
                    case "BEST_MATCH": return 0;
                    case "SAME_DISTRICT": return 1;
                    case "DIFFERENT_DISTRICT": return 2;
                    default: return 3;
                }
            })
            .thenComparing(UserWithMatchResponse::getFullName)
        );

        return responses;
    }

    /**
     * Determines the match type between user area and issue area.
     */
    private String determineMatchType(String userDistrict, String userArea, String issueDistrict, String issueArea) {
        if (userDistrict == null || userDistrict.isEmpty()) {
            return "DIFFERENT_DISTRICT";
        }

        boolean sameDistrict = userDistrict.equalsIgnoreCase(issueDistrict);

        if (sameDistrict) {
            if (userArea != null && !userArea.isEmpty() && 
                issueArea != null && !issueArea.isEmpty() && 
                userArea.equalsIgnoreCase(issueArea)) {
                return "BEST_MATCH";
            }
            return "SAME_DISTRICT";
        }

        return "DIFFERENT_DISTRICT";
    }
}
