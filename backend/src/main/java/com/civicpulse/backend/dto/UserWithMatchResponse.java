package com.civicpulse.backend.dto;

public class UserWithMatchResponse {
    private Long id;
    private String fullName;
    private String email;
    private String phone;
    private String role;
    private String district;
    private String area;
    private String matchType; // "BEST_MATCH", "SAME_DISTRICT", "DIFFERENT_DISTRICT"

    public UserWithMatchResponse() {
    }

    public UserWithMatchResponse(Long id, String fullName, String email, String phone, String role, 
                                  String district, String area, String matchType) {
        this.id = id;
        this.fullName = fullName;
        this.email = email;
        this.phone = phone;
        this.role = role;
        this.district = district;
        this.area = area;
        this.matchType = matchType;
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public String getDistrict() {
        return district;
    }

    public void setDistrict(String district) {
        this.district = district;
    }

    public String getArea() {
        return area;
    }

    public void setArea(String area) {
        this.area = area;
    }

    public String getMatchType() {
        return matchType;
    }

    public void setMatchType(String matchType) {
        this.matchType = matchType;
    }
}
