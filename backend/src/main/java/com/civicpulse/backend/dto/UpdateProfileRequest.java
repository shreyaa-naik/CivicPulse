package com.civicpulse.backend.dto;

public class UpdateProfileRequest {
    private String email;
    private String fullName;
    private String phone;
    private String district;
    private String area;

    public UpdateProfileRequest() {}

    public UpdateProfileRequest(String email, String fullName, String phone, String district, String area) {
        this.email = email;
        this.fullName = fullName;
        this.phone = phone;
        this.district = district;
        this.area = area;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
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
}
