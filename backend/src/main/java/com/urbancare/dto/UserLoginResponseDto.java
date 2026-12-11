
package com.urbancare.dto;

public class UserLoginResponseDto {

    private Long id;
    private String fullName;
    private String email;
    private String message;
    private String profileImage;
    private String mobile;
    private String role;
    private String token;

    public UserLoginResponseDto(
            Long id,
            String fullName,
            String email,
            String message,
            String profileImage,
            String mobile,
            String role,
            String token) {

        this.id = id;
        this.fullName = fullName;
        this.email = email;
        this.message = message;
        this.profileImage = profileImage;
        this.mobile = mobile;
        this.role = role;
        this.token = token;
    }

    public Long getId() {
        return id;
    }

    public String getFullName() {
        return fullName;
    }

    public String getEmail() {
        return email;
    }

    public String getMessage() {
        return message;
    }

    public String getProfileImage() {
        return profileImage;
    }

    public String getMobile() {
        return mobile;
    }

    public String getRole() {
        return role;
    }

    public String getToken() {
        return token;
    }
}
