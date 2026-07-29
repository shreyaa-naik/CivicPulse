package com.civicpulse.backend.controller;

import com.civicpulse.backend.dto.LoginRequest;
import com.civicpulse.backend.dto.RegisterRequest;
import com.civicpulse.backend.dto.UpdateProfileRequest;
import com.civicpulse.backend.entity.User;
import com.civicpulse.backend.entity.Role;
import com.civicpulse.backend.service.UserService;
import com.civicpulse.backend.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;
    private final JwtService jwtService;

    public AuthController(UserService userService, JwtService jwtService) {
        this.userService = userService;
        this.jwtService = jwtService;
    }

    @PostMapping("/register")
    public ResponseEntity<RegisterResponse> registerUser(@RequestBody RegisterRequest request) {
        User registeredUser = userService.registerUser(request);
        RegisterResponse response = new RegisterResponse("User registered successfully", registeredUser.getId());
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> loginUser(@RequestBody LoginRequest request) {
        User loggedInUser = userService.loginUser(request);
        String token = jwtService.generateToken(loggedInUser);
        LoginResponse response = new LoginResponse(
                "Login successful",
                token,
                loggedInUser.getId(),
                loggedInUser.getFullName(),
                loggedInUser.getEmail(),
                loggedInUser.getRole().name(),
                loggedInUser.getDistrict(),
                loggedInUser.getArea(),
                loggedInUser.getPhone()
        );
        return ResponseEntity.ok(response);
    }

    @PutMapping("/update-profile")
    public ResponseEntity<UpdateProfileResponse> updateProfile(@RequestBody UpdateProfileRequest request) {
        try {
            User updatedUser = userService.updateUserProfile(request);
            UpdateProfileResponse response = new UpdateProfileResponse(
                    "Profile updated successfully",
                    updatedUser.getFullName(),
                    updatedUser.getPhone(),
                    updatedUser.getDistrict(),
                    updatedUser.getArea()
            );
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new UpdateProfileResponse("Error updating profile: " + e.getMessage(), null, null, null, null));
        }
    }

    public record RegisterResponse(String message, Long userId) {}

    public record LoginResponse(String message, String token, Long userId, String fullName, String email, String role, String district, String area, String phone) {}

    public record UpdateProfileResponse(String message, String fullName, String phone, String district, String area) {}
}
