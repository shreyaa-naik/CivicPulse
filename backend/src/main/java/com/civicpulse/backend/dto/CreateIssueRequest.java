package com.civicpulse.backend.dto;

public class CreateIssueRequest {

    private String title;
    private String description;
    private String category;
    private String location;
    private String district;
    private String area;
    private String priority;

    private String citizenImages;

    // No-argument constructor
    public CreateIssueRequest() {
    }

    // Constructor with all fields
    public CreateIssueRequest(String title, String description, String category, String location, String district, String area, String priority) {
        this.title = title;
        this.description = description;
        this.category = category;
        this.location = location;
        this.district = district;
        this.area = area;
        this.priority = priority;
    }

    public CreateIssueRequest(String title, String description, String category, String location, String district, String area, String priority, String citizenImages) {
        this.title = title;
        this.description = description;
        this.category = category;
        this.location = location;
        this.district = district;
        this.area = area;
        this.priority = priority;
        this.citizenImages = citizenImages;
    }

    // Getters and Setters
    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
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

    public String getPriority() {
        return priority;
    }

    public void setPriority(String priority) {
        this.priority = priority;
    }

    public String getCitizenImages() {
        return citizenImages;
    }

    public void setCitizenImages(String citizenImages) {
        this.citizenImages = citizenImages;
    }

    @Override
    public String toString() {
        return "CreateIssueRequest{" +
                "title='" + title + '\'' +
                ", description='" + description + '\'' +
                ", category='" + category + '\'' +
                ", location='" + location + '\'' +
                ", priority='" + priority + '\'' +
                ", citizenImages='" + citizenImages + '\'' +
                '}';
    }
}
