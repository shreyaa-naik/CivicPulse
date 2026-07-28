package com.civicpulse.backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/test")
public class TestController {

    @GetMapping("/protected")
    public ResponseEntity<TestResponse> testProtectedEndpoint() {
        TestResponse response = new TestResponse("JWT authentication is working", "authenticated");
        return ResponseEntity.ok(response);
    }

    public record TestResponse(String message, String status) {}
}
