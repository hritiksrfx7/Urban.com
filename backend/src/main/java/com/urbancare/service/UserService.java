
package com.urbancare.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.urbancare.dto.ChangePasswordDto;
import com.urbancare.dto.UserLoginDto;
import com.urbancare.dto.UserLoginResponseDto;
import com.urbancare.dto.UserProfileUpdateDto;
import com.urbancare.dto.UserRegistrationDto;
import com.urbancare.entity.User;
import com.urbancare.repository.UserRepository;
import com.urbancare.security.JwtService;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtService jwtService;

    // REGISTER USER - DTO
    public User registerUser(UserRegistrationDto dto) {

        if (userRepository.findByEmail(dto.getEmail()).isPresent()) {
            throw new RuntimeException("Email already registered");
        }

        User user = new User();
        user.setFullName(dto.getFullName());
        user.setEmail(dto.getEmail().trim().toLowerCase());
        user.setMobile(dto.getMobile());
        user.setPassword(passwordEncoder.encode(dto.getPassword()));
        user.setRole("CUSTOMER");

        return userRepository.save(user);
    }

    // REGISTER USER - ENTITY
    public User registerUser(User user) {

        String email = user.getEmail().trim().toLowerCase();

        if (userRepository.findByEmail(email).isPresent()) {
            throw new RuntimeException("Email already registered");
        }

        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setRole("CUSTOMER");

        return userRepository.save(user);
    }

    // LOGIN USER - DTO
    public UserLoginResponseDto loginUser(UserLoginDto dto) {

        User user = userRepository
                .findByEmail(dto.getEmail().trim().toLowerCase())
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!passwordEncoder.matches(dto.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid password");
        }

        return createLoginResponse(user, "Login successful");
    }

    // LOGIN USER - ENTITY
    public UserLoginResponseDto loginUser(User user) {

        User existingUser = userRepository
                .findByEmail(user.getEmail().trim().toLowerCase())
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!passwordEncoder.matches(
                user.getPassword(),
                existingUser.getPassword())) {
            throw new RuntimeException("Invalid password");
        }

        return createLoginResponse(existingUser, "Login successful");
    }

    // COMMON LOGIN RESPONSE
    private UserLoginResponseDto createLoginResponse(
            User user, String message) {

        String token = jwtService.generateToken(
                user.getEmail(),
                user.getRole()
        );

        return new UserLoginResponseDto(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                message,
                user.getProfileImage(),
                user.getMobile(),
                user.getRole(),
                token
        );
    }

    // GET USER BY ID
    public UserLoginResponseDto getUserById(Long id) {

        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return new UserLoginResponseDto(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                "User found",
                user.getProfileImage(),
                user.getMobile(),
                user.getRole(),
                null
        );
    }

    // UPDATE USER PROFILE
    public UserLoginResponseDto updateUser(
            Long id,
            UserProfileUpdateDto dto) {

        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (dto.getFullName() == null || dto.getFullName().isBlank()) {
            throw new RuntimeException("Full name is required");
        }

        if (dto.getEmail() == null || dto.getEmail().isBlank()) {
            throw new RuntimeException("Email is required");
        }

        String newEmail = dto.getEmail().trim().toLowerCase();

        User existingUser = userRepository.findByEmail(newEmail)
                .orElse(null);

        if (existingUser != null && !existingUser.getId().equals(id)) {
            throw new RuntimeException("Email already in use");
        }

        user.setFullName(dto.getFullName().trim());
        user.setEmail(newEmail);

        if (dto.getMobile() != null) {
            user.setMobile(dto.getMobile().trim());
        }

        User updatedUser = userRepository.save(user);

        return createLoginResponse(
                updatedUser,
                "Profile updated successfully"
        );
    }

    // CHANGE PASSWORD
    public String changePassword(Long id, ChangePasswordDto dto) {

        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!passwordEncoder.matches(
                dto.getCurrentPassword(),
                user.getPassword())) {
            throw new RuntimeException("Current password is incorrect");
        }

        if (dto.getNewPassword() == null ||
                dto.getNewPassword().length() < 6) {
            throw new RuntimeException(
                    "New password must contain at least 6 characters"
            );
        }

        if (passwordEncoder.matches(
                dto.getNewPassword(),
                user.getPassword())) {
            throw new RuntimeException(
                    "New password must be different from current password"
            );
        }

        user.setPassword(passwordEncoder.encode(dto.getNewPassword()));
        userRepository.save(user);

        return "Password updated successfully";
    }

    // RESET PASSWORD BY USER ID
    public String resetPassword(Long id, String newPassword) {

        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        validateNewPassword(newPassword);

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        return "Password reset successfully";
    }

    // RESET PASSWORD BY EMAIL - FOR FORGOT PASSWORD OTP
    public String resetPassword(String email, String newPassword) {

        User user = userRepository
                .findByEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new RuntimeException("User not found"));

        validateNewPassword(newPassword);

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        return "Password reset successfully";
    }

    // PASSWORD VALIDATION
    private void validateNewPassword(String password) {

        if (password == null || password.length() < 8) {
            throw new RuntimeException(
                    "Password must contain at least 8 characters"
            );
        }
    }

    // GET ALL USERS
    public List<UserLoginResponseDto> getAllUsers() {

        return userRepository.findAll()
                .stream()
                .map(user -> new UserLoginResponseDto(
                        user.getId(),
                        user.getFullName(),
                        user.getEmail(),
                        "User details",
                        user.getProfileImage(),
                        user.getMobile(),
                        user.getRole(),
                        null
                ))
                .collect(Collectors.toList());
    }

    // GET USER EMAIL - FOR PREAUTHORIZE
    public String getUserEmail(Long id) {

        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return user.getEmail();
    }

    // UPLOAD ADMIN PROFILE IMAGE
    public String uploadProfileImage(Long id, MultipartFile file)
            throws IOException {

        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!"ADMIN".equalsIgnoreCase(user.getRole())) {
            throw new RuntimeException(
                    "Only admin can upload profile image"
            );
        }

        if (file == null || file.isEmpty()) {
            throw new RuntimeException("Please select an image");
        }

        if (file.getSize() > 5 * 1024 * 1024) {
            throw new RuntimeException("Image size must be less than 5MB");
        }

        String contentType = file.getContentType();

        if (contentType == null || !contentType.startsWith("image/")) {
            throw new RuntimeException("Only image files are allowed");
        }

        String originalName = file.getOriginalFilename();
        String extension = "";

        if (originalName != null && originalName.contains(".")) {
            extension = originalName.substring(
                    originalName.lastIndexOf(".")
            );
        }

        String fileName = UUID.randomUUID() + extension;

        Path uploadPath = Paths.get("uploads/admins")
                .toAbsolutePath()
                .normalize();

        Files.createDirectories(uploadPath);

        Path filePath = uploadPath.resolve(fileName);

        Files.copy(
                file.getInputStream(),
                filePath,
                StandardCopyOption.REPLACE_EXISTING
        );

        String imageUrl = "/uploads/admins/" + fileName;

        user.setProfileImage(imageUrl);
        userRepository.save(user);

        return imageUrl;
    }
}
