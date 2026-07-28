package com.civicpulse.backend.dto;

public class RegisterRequest {

    private String fullName;
    private String email;
    private String password;
    private String phone;
    private String district;
    private String area;
    private String role;

    // No-argument constructor
    public RegisterRequest() {
    }

    // Constructor with all fields
    public RegisterRequest(String fullName, String email, String password, String phone, String district, String area) {
        this.fullName = fullName;
        this.email = email;
        this.password = password;
        this.phone = phone;
        this.district = district;
        this.area = area;
    }

    // Getters and Setters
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

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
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

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    @Override
    public String toString() {
        return "RegisterRequest{" +
                "fullName='" + fullName + '\'' +
                ", email='" + email + '\'' +
                ", password='[PROTECTED]'" +
                ", phone='" + phone + '\'' +
                '}';
    }
}
