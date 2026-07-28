package com.civicpulse.backend.controller;

import com.civicpulse.backend.dto.UserResponse;
import com.civicpulse.backend.dto.UserWithMatchResponse;
import com.civicpulse.backend.dto.WorkerDetailResponse;
import com.civicpulse.backend.entity.User;
import com.civicpulse.backend.service.UserService;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/check-email")
    public ResponseEntity<Map<String, Boolean>> checkEmail(@RequestParam String email) {
        boolean exists = userService.emailExists(email);
        return ResponseEntity.ok(Map.of("exists", exists));
    }

    /**
     * Returns a list of users with the given role.
     * Used by the Authority dashboard to populate the officer dropdown.
     * Requires authentication (any valid JWT).
     */
    @GetMapping("/by-role")
    public ResponseEntity<List<UserResponse>> getUsersByRole(@RequestParam String role) {
        List<UserResponse> users = userService.getUsersByRole(role);
        return ResponseEntity.ok(users);
    }

    /**
     * Returns Officers sorted by area match with the given issue location.
     * Priority: Same District + Same Area > Same District + Different Area > Different District
     */
    @GetMapping("/officers-by-area")
    public ResponseEntity<List<UserWithMatchResponse>> getOfficersByArea(
            @RequestParam String district,
            @RequestParam(required = false) String area) {
        List<UserWithMatchResponse> officers = userService.getOfficersByArea(district, area);
        return ResponseEntity.ok(officers);
    }

    /**
     * Returns Workers sorted by area match with the given issue location.
     * Priority: Same District + Same Area > Same District + Different Area > Different District
     */
    @GetMapping("/workers-by-area")
    public ResponseEntity<List<UserWithMatchResponse>> getWorkersByArea(
            @RequestParam String district,
            @RequestParam(required = false) String area) {
        List<UserWithMatchResponse> workers = userService.getWorkersByArea(district, area);
        return ResponseEntity.ok(workers);
    }

    /**
     * Returns Workers with detailed information for Officer assignment.
     * Includes: name, email, phone, district, area, status, average rating, active task count, availability
     * Sorted by: District match > Area match > Lower active task count > Higher average rating
     */
    @GetMapping("/workers-with-details")
    public ResponseEntity<List<WorkerDetailResponse>> getWorkersWithDetails(
            @RequestParam String district,
            @RequestParam(required = false) String area) {
        List<WorkerDetailResponse> workers = userService.getWorkersWithDetails(district, area);
        return ResponseEntity.ok(workers);
    }

    /**
     * Returns Workers filtered by the logged-in Officer's District.
     * This ensures Officers only see Workers from their own District.
     * Requires authentication (OFFICER role).
     */
    @GetMapping("/officer-workers")
    public ResponseEntity<List<WorkerDetailResponse>> getOfficerWorkers() {
        User currentUser = userService.getCurrentUser();
        
        // Only OFFICER can access this endpoint
        if (currentUser.getRole() != com.civicpulse.backend.entity.Role.OFFICER) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        
        String officerDistrict = currentUser.getDistrict();
        if (officerDistrict == null || officerDistrict.trim().isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
        
        List<WorkerDetailResponse> workers = userService.getWorkersByDistrict(officerDistrict);
        System.out.println("Officer Workers API - District: " + officerDistrict + ", Workers found: " + workers.size());
        return ResponseEntity.ok(workers);
    }

    /**
     * Create an Officer (Authority only)
     * POST /api/users/officer
     * Body: { fullName, email, password, phone, district }
     */
    @PostMapping("/officer")
    public ResponseEntity<UserResponse> createOfficer(@RequestBody CreateOfficerRequest request) {
        User currentUser = userService.getCurrentUser();
        
        // Only AUTHORITY can create Officers
        if (!currentUser.getRole().name().equals("AUTHORITY")) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        
        User officer = userService.createOfficer(
            request.fullName(),
            request.email(),
            request.password(),
            request.phone(),
            request.district()
        );
        
        return ResponseEntity.ok(new UserResponse(officer.getId(), officer.getFullName(), officer.getEmail(), officer.getRole().name()));
    }

    /**
     * Create a Worker (Officer only)
     * POST /api/users/worker
     * Body: { fullName, email, password, phone, area }
     * District is auto-filled from the logged-in Officer's district
     */
    @PostMapping("/worker")
    public ResponseEntity<UserResponse> createWorker(@RequestBody CreateWorkerRequest request) {
        User currentUser = userService.getCurrentUser();
        
        // Only OFFICER can create Workers
        if (!currentUser.getRole().name().equals("OFFICER")) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        
        // Officer can only create Workers in their own District
        String officerDistrict = currentUser.getDistrict();
        if (officerDistrict == null || officerDistrict.trim().isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
        
        User worker = userService.createWorker(
            request.fullName(),
            request.email(),
            request.password(),
            request.phone(),
            officerDistrict, // Auto-fill from Officer's district
            request.area()
        );
        
        return ResponseEntity.ok(new UserResponse(worker.getId(), worker.getFullName(), worker.getEmail(), worker.getRole().name()));
    }

    public record CreateOfficerRequest(String fullName, String email, String password, String phone, String district) {}
    public record CreateWorkerRequest(String fullName, String email, String password, String phone, String area) {}

    /**
     * Get all users for validation (temporary endpoint - no auth required)
     * Returns: id, fullName, email, role, district, area
     */
    @GetMapping("/all")
    public ResponseEntity<List<Map<String, Object>>> getAllUsers() {
        List<com.civicpulse.backend.entity.User> users = userService.getAllUsers();
        List<Map<String, Object>> result = users.stream()
            .map(user -> {
                Map<String, Object> map = new java.util.HashMap<>();
                map.put("id", user.getId());
                map.put("fullName", user.getFullName());
                map.put("email", user.getEmail());
                map.put("role", user.getRole().name());
                map.put("district", user.getDistrict());
                map.put("area", user.getArea());
                return map;
            })
            .collect(java.util.stream.Collectors.toList());
        return ResponseEntity.ok(result);
    }
}
