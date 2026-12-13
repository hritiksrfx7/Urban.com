package com.urbancare.service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

@Service
public class OtpService {

    private static final Logger log = LoggerFactory.getLogger(OtpService.class);

    private static final long COOLDOWN_MS = 30_000;          // 30 seconds
    private static final long OTP_VALID_MS = 5 * 60_000;     // 5 minutes
    private static final long RESET_TOKEN_VALID_MS = 10 * 60_000; // 10 minutes
    private static final int MAX_ATTEMPTS = 5;

    // Thrown when the user asks for OTP too quickly
    public static class OtpRateLimitException extends RuntimeException {
        public OtpRateLimitException(String message) {
            super(message);
        }
    }

    // Thrown when the email could not be delivered
    public static class OtpEmailException extends RuntimeException {
        public OtpEmailException(String message, Throwable cause) {
            super(message, cause);
        }
    }

    private final SecureRandom random = new SecureRandom();
    private final EmailService emailService;

    // Booking / signup OTP
    private final ConcurrentHashMap<String, String> otpStorage = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, Long> otpExpiry = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, Long> resendCooldown = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, Integer> otpAttempts = new ConcurrentHashMap<>();

    // Forgot password OTP
    private final ConcurrentHashMap<String, String> forgotOtpStorage = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, Long> forgotOtpExpiry = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, Long> forgotResendCooldown = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, Integer> forgotOtpAttempts = new ConcurrentHashMap<>();

    // Reset password tokens
    private final ConcurrentHashMap<String, String> resetTokens = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, Long> resetTokenExpiry = new ConcurrentHashMap<>();

    public OtpService(EmailService emailService) {
        this.emailService = emailService;
    }

    // ---------------------------------------------------------
    // Helpers
    // ---------------------------------------------------------

    private String normalize(String email) {
        return email == null ? "" : email.trim().toLowerCase();
    }

    private String newOtp() {
        return String.valueOf(100000 + random.nextInt(900000));
    }

    private boolean sameOtp(String saved, String entered) {
        if (saved == null || entered == null) {
            return false;
        }
        return MessageDigest.isEqual(
                saved.getBytes(StandardCharsets.UTF_8),
                entered.trim().getBytes(StandardCharsets.UTF_8));
    }

    private void checkCooldown(ConcurrentHashMap<String, Long> cooldownMap,
                               String email, long now) {

        Long lastSent = cooldownMap.get(email);

        if (lastSent != null && now - lastSent < COOLDOWN_MS) {
            long remaining = (long) Math.ceil((COOLDOWN_MS - (now - lastSent)) / 1000.0);

            throw new OtpRateLimitException(
                    "Please wait " + remaining + " seconds before requesting another OTP.");
        }
    }

    // Removes old expired data so memory does not keep growing
    private void cleanup() {
        long now = System.currentTimeMillis();

        otpExpiry.entrySet().removeIf(e -> {
            if (now > e.getValue()) {
                otpStorage.remove(e.getKey());
                otpAttempts.remove(e.getKey());
                return true;
            }
            return false;
        });

        forgotOtpExpiry.entrySet().removeIf(e -> {
            if (now > e.getValue()) {
                forgotOtpStorage.remove(e.getKey());
                forgotOtpAttempts.remove(e.getKey());
                return true;
            }
            return false;
        });

        resetTokenExpiry.entrySet().removeIf(e -> {
            if (now > e.getValue()) {
                resetTokens.remove(e.getKey());
                return true;
            }
            return false;
        });

        resendCooldown.entrySet().removeIf(e -> now - e.getValue() > COOLDOWN_MS);
        forgotResendCooldown.entrySet().removeIf(e -> now - e.getValue() > COOLDOWN_MS);
    }

    // ---------------------------------------------------------
    // Booking / signup OTP
    // ---------------------------------------------------------

    public String generateOtp(String rawEmail) {

        cleanup();

        String email = normalize(rawEmail);
        long now = System.currentTimeMillis();

        checkCooldown(resendCooldown, email, now);

        String otp = newOtp();

        otpStorage.put(email, otp);
        otpExpiry.put(email, now + OTP_VALID_MS);
        otpAttempts.remove(email);

        try {
            emailService.sendOtpEmail(email, otp);
            resendCooldown.put(email, System.currentTimeMillis());

        } catch (RuntimeException e) {
            otpStorage.remove(email);
            otpExpiry.remove(email);

            log.error("generateOtp failed for {}: {}", email, e.getMessage());

            throw new OtpEmailException(
                    "OTP email could not be sent. Please try again later.", e);
        }

        return otp;
    }

    public boolean verifyOtp(String rawEmail, String enteredOtp) {

        String email = normalize(rawEmail);

        String savedOtp = otpStorage.get(email);
        Long expiryTime = otpExpiry.get(email);

        if (savedOtp == null || expiryTime == null || enteredOtp == null) {
            return false;
        }

        if (System.currentTimeMillis() > expiryTime) {
            clearOtp(email);
            return false;
        }

        if (otpAttempts.getOrDefault(email, 0) >= MAX_ATTEMPTS) {
            clearOtp(email);
            return false;
        }

        if (sameOtp(savedOtp, enteredOtp)) {
            clearOtp(email);
            return true;
        }

        int attempts = otpAttempts.merge(email, 1, Integer::sum);

        if (attempts >= MAX_ATTEMPTS) {
            clearOtp(email);
        }

        return false;
    }

    private void clearOtp(String email) {
        otpStorage.remove(email);
        otpExpiry.remove(email);
        otpAttempts.remove(email);
    }

    // ---------------------------------------------------------
    // Forgot password OTP
    // ---------------------------------------------------------

    public void generateForgotPasswordOtp(String rawEmail) {

        cleanup();

        String email = normalize(rawEmail);
        long now = System.currentTimeMillis();

        checkCooldown(forgotResendCooldown, email, now);

        String otp = newOtp();

        try {
            emailService.sendOtpEmail(email, otp);

        } catch (RuntimeException e) {
            log.error("generateForgotPasswordOtp failed for {}: {}", email, e.getMessage());

            throw new OtpEmailException(
                    "OTP email could not be sent. Please try again later.", e);
        }

        // Save only after the email has really been sent
        forgotOtpStorage.put(email, otp);
        forgotOtpExpiry.put(email, now + OTP_VALID_MS);
        forgotResendCooldown.put(email, now);
        forgotOtpAttempts.remove(email);
    }

    public boolean verifyForgotPasswordOtp(String rawEmail, String enteredOtp) {

        String email = normalize(rawEmail);

        String savedOtp = forgotOtpStorage.get(email);
        Long expiryTime = forgotOtpExpiry.get(email);

        if (savedOtp == null || expiryTime == null || enteredOtp == null) {
            return false;
        }

        if (System.currentTimeMillis() > expiryTime) {
            clearForgotOtp(email);
            return false;
        }

        if (forgotOtpAttempts.getOrDefault(email, 0) >= MAX_ATTEMPTS) {
            clearForgotOtp(email);
            return false;
        }

        if (sameOtp(savedOtp, enteredOtp)) {
            clearForgotOtp(email);
            return true;
        }

        int attempts = forgotOtpAttempts.merge(email, 1, Integer::sum);

        if (attempts >= MAX_ATTEMPTS) {
            clearForgotOtp(email);
        }

        return false;
    }

    private void clearForgotOtp(String email) {
        forgotOtpStorage.remove(email);
        forgotOtpExpiry.remove(email);
        forgotOtpAttempts.remove(email);
    }

    // ---------------------------------------------------------
    // Reset token
    // ---------------------------------------------------------

    public String verifyForgotPasswordOtpAndGenerateToken(
            String rawEmail, String enteredOtp) {

        String email = normalize(rawEmail);

        if (!verifyForgotPasswordOtp(email, enteredOtp)) {
            return null;
        }

        String token = UUID.randomUUID().toString();

        resetTokens.put(token, email);
        resetTokenExpiry.put(token, System.currentTimeMillis() + RESET_TOKEN_VALID_MS);

        return token;
    }

    public boolean validateAndConsumeResetToken(String rawEmail, String token) {

        if (token == null) {
            return false;
        }

        String email = normalize(rawEmail);

        String savedEmail = resetTokens.get(token);
        Long expiry = resetTokenExpiry.get(token);

        if (savedEmail == null || expiry == null) {
            return false;
        }

        // Token can be used only once
        resetTokens.remove(token);
        resetTokenExpiry.remove(token);

        return savedEmail.equals(email) && System.currentTimeMillis() <= expiry;
    }
}