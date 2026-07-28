package com.civicpulse.backend.dto;

public class WorkerDetailResponse {
    private Long id;
    private String fullName;
    private String email;
    private String phone;
    private String district;
    private String area;
    private String status;
    private Double averageRating;
    private Integer activeTaskCount;
    private String availability;
    private String matchType;
    private boolean recommended;

    public WorkerDetailResponse() {
    }

    public WorkerDetailResponse(Long id, String fullName, String email, String phone, 
                                String district, String area, String status, 
                                Double averageRating, Integer activeTaskCount, 
                                String availability, String matchType, boolean recommended) {
        this.id = id;
        this.fullName = fullName;
        this.email = email;
        this.phone = phone;
        this.district = district;
        this.area = area;
        this.status = status;
        this.averageRating = averageRating;
        this.activeTaskCount = activeTaskCount;
        this.availability = availability;
        this.matchType = matchType;
        this.recommended = recommended;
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

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Double getAverageRating() {
        return averageRating;
    }

    public void setAverageRating(Double averageRating) {
        this.averageRating = averageRating;
    }

    public Integer getActiveTaskCount() {
        return activeTaskCount;
    }

    public void setActiveTaskCount(Integer activeTaskCount) {
        this.activeTaskCount = activeTaskCount;
    }

    public String getAvailability() {
        return availability;
    }

    public void setAvailability(String availability) {
        this.availability = availability;
    }

    public String getMatchType() {
        return matchType;
    }

    public void setMatchType(String matchType) {
        this.matchType = matchType;
    }

    public boolean isRecommended() {
        return recommended;
    }

    public void setRecommended(boolean recommended) {
        this.recommended = recommended;
    }
}
