package com.urbancare.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.urbancare.dto.ForgotPasswordOtpDto;
import com.urbancare.dto.ForgotPasswordRequestDto;
import com.urbancare.dto.OtpVerificationDto;
import com.urbancare.dto.ResetPasswordDto;
import com.urbancare.repository.UserRepository;
import com.urbancare.service.OtpService;
import com.urbancare.service.UserService;

@RestController
@RequestMapping("/api/otp")
public class OtpController {

    private final OtpService otpService;
    private final UserService userService;
    private final UserRepository userRepository;

    public OtpController(OtpService otpService,
                         UserRepository userRepository,
                         UserService userService) {
        this.otpService = otpService;
        this.userRepository = userRepository;
        this.userService = userService;
    }

    // ==========================================
    // 1. SEND OTP (booking confirmation)
    // ==========================================

    @PostMapping("/send/{userId}")
    public ResponseEntity<String> sendOtp(@PathVariable("userId") Long userId) {

        var user = userRepository.findById(userId);

        if (user.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("User not found.");
        }

        try {
            otpService.generateOtp(user.get().getEmail());

            return ResponseEntity.ok(
                    "OTP sent successfully to your registered email.");

        } catch (OtpService.OtpRateLimitException e) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(e.getMessage());

        } catch (OtpService.OtpEmailException e) {
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                    .body(e.getMessage());
        }
    }

    // ==========================================
    // 2. VERIFY OTP (booking confirmation)
    // ==========================================

    @PostMapping("/verify/{userId}")
    public ResponseEntity<String> verifyOtp(
            @PathVariable("userId") Long userId,
            @RequestBody OtpVerificationDto otpVerificationDto) {

        var user = userRepository.findById(userId);

        if (user.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("User not found.");
        }

        boolean isValid = otpService.verifyOtp(
                user.get().getEmail(),
                otpVerificationDto.getOtp());

        if (isValid) {
            return ResponseEntity.ok("OTP verified successfully.");
        }

        return ResponseEntity.badRequest().body("Invalid or expired OTP.");
    }

    // ==========================================
    // 3. FORGOT PASSWORD - SEND OTP
    // ==========================================

    @PostMapping("/forgot-password/send")
    public ResponseEntity<String> sendForgotPasswordOtp(
            @RequestBody ForgotPasswordRequestDto request) {

        if (request == null || request.getEmail() == null
                || request.getEmail().isBlank()) {
            return ResponseEntity.badRequest().body("Email is required.");
        }

        String email = request.getEmail().trim().toLowerCase();

        if (userRepository.findByEmail(email).isEmpty()) {
            return ResponseEntity.badRequest()
                    .body("No account found with this email.");
        }

        try {
            otpService.generateForgotPasswordOtp(email);

            return ResponseEntity.ok("OTP sent successfully.");

        } catch (OtpService.OtpRateLimitException e) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(e.getMessage());

        } catch (OtpService.OtpEmailException e) {
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                    .body(e.getMessage());
        }
    }

    // ==========================================
    // 4. FORGOT PASSWORD - VERIFY OTP
    // ==========================================

    @PostMapping("/forgot-password/verify")
    public ResponseEntity<String> verifyForgotPasswordOtp(
            @RequestBody ForgotPasswordOtpDto request) {

        if (request == null || request.getEmail() == null
                || request.getOtp() == null) {
            return ResponseEntity.badRequest()
                    .body("Email and OTP are required.");
        }

        String email = request.getEmail().trim().toLowerCase();

        String token = otpService.verifyForgotPasswordOtpAndGenerateToken(
                email, request.getOtp());

        if (token == null) {
            return ResponseEntity.badRequest()
                    .body("Invalid or expired OTP.");
        }

        return ResponseEntity.ok(token);
    }

    // ==========================================
    // 5. RESET PASSWORD
    // ==========================================

    @PutMapping("/reset-password")
    public ResponseEntity<String> resetPassword(
            @RequestBody ResetPasswordDto dto) {

        if (dto == null || dto.getEmail() == null || dto.getToken() == null
                || dto.getNewPassword() == null
                || dto.getNewPassword().isBlank()) {
            return ResponseEntity.badRequest()
                    .body("All fields are required.");
        }

        String email = dto.getEmail().trim().toLowerCase();

        if (dto.getNewPassword().length() < 8) {
            return ResponseEntity.badRequest()
                    .body("Password must be at least 8 characters.");
        }

        boolean validToken = otpService.validateAndConsumeResetToken(
                email, dto.getToken());

        if (!validToken) {
            return ResponseEntity.badRequest()
                    .body("Invalid or expired reset token.");
        }

        try {
            String response = userService.resetPassword(
                    email, dto.getNewPassword());

            return ResponseEntity.ok(response);

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body("Unable to reset password.");
        }
    }
}
