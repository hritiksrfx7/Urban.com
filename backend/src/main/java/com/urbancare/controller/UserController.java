package com.urbancare.controller;

import java.io.IOException;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.urbancare.dto.ChangePasswordDto;
import com.urbancare.dto.UserLoginDto;
import com.urbancare.dto.UserLoginResponseDto;
import com.urbancare.dto.UserProfileUpdateDto;
import com.urbancare.dto.UserRegistrationDto;
import com.urbancare.service.UserService;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    // ==========================================
    // 1. REGISTER USER
    // ==========================================

    @PostMapping("/register")
    public ResponseEntity<?> registerUser(
            @RequestBody UserRegistrationDto dto) {

        try {
            userService.registerUser(dto);

            return ResponseEntity.ok(
                    "User registered successfully!"
            );

        } catch (RuntimeException e) {
            String msg = "Email already registered".equals(e.getMessage())
                    ? "This email is already registered. Please login."
                    : "Unable to create account. Please try again.";

            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", msg));
        }
    }

    // ==========================================
    // 2. LOGIN USER
    // ==========================================

    @PostMapping("/login")
    public ResponseEntity<?> loginUser(
            @RequestBody UserLoginDto dto) {

        try {
            UserLoginResponseDto response =
                    userService.loginUser(dto);

            return ResponseEntity.ok(response);

        } catch (RuntimeException e) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Invalid email or password"));
        }
    }

    // ==========================================
    // 3. GET USER PROFILE
    // ==========================================

    @GetMapping("/{id}")
    @PreAuthorize(
        "hasRole('ADMIN') or authentication.name == @userService.getUserEmail(#id)"
    )
    public ResponseEntity<UserLoginResponseDto> getUserById(
            @PathVariable("id") Long id) {

        UserLoginResponseDto response =
                userService.getUserById(id);

        return ResponseEntity.ok(response);
    }

    // ==========================================
    // 4. UPDATE USER PROFILE
    // ==========================================

    @PutMapping("/{id}")
    @PreAuthorize(
        "hasRole('ADMIN') or authentication.name == @userService.getUserEmail(#id)"
    )
    public ResponseEntity<UserLoginResponseDto> updateUser(
            @PathVariable("id") Long id,
            @RequestBody UserProfileUpdateDto dto) {

        UserLoginResponseDto response =
                userService.updateUser(id, dto);

        return ResponseEntity.ok(response);
    }

    // ==========================================
    // 5. CHANGE PASSWORD
    // ==========================================

    @PutMapping("/{id}/change-password")
    @PreAuthorize(
        "hasRole('ADMIN') or authentication.name == @userService.getUserEmail(#id)"
    )
    public ResponseEntity<String> changePassword(
            @PathVariable("id") Long id,
            @RequestBody ChangePasswordDto dto) {

        String response =
                userService.changePassword(id, dto);

        return ResponseEntity.ok(response);
    }

    // ==========================================
    // 6. UPLOAD ADMIN PROFILE IMAGE
    // ==========================================

    @PostMapping(
        value = "/{id}/upload-profile-image",
        consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> uploadProfileImage(
            @PathVariable("id") Long id,
            @RequestParam("file") MultipartFile file)
            throws IOException {

        String imageUrl =
                userService.uploadProfileImage(id, file);

        return ResponseEntity.ok(imageUrl);
    }

    // ==========================================
    // 7. GET ALL USERS (ADMIN)
    // ==========================================

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<UserLoginResponseDto>> getAllUsers() {

        List<UserLoginResponseDto> users =
                userService.getAllUsers();

        return ResponseEntity.ok(users);
    }
}