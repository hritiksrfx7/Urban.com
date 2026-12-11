

package com.urbancare.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.urbancare.entity.User;
import com.urbancare.repository.UserRepository;

@Service
public class ProfileImageService {

    private final UserRepository userRepository;

    private final Path uploadPath = Path.of("uploads", "profiles");

    public ProfileImageService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public String uploadProfileImage(Long userId, MultipartFile file)
            throws IOException {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (file == null || file.isEmpty()) {
            throw new RuntimeException("Please select an image");
        }

        if (file.getContentType() == null ||
                !file.getContentType().startsWith("image/")) {
            throw new RuntimeException("Only image files are allowed");
        }

        Files.createDirectories(uploadPath);

        String originalName = file.getOriginalFilename();
        String extension = "";

        if (originalName != null && originalName.contains(".")) {
            extension = originalName.substring(originalName.lastIndexOf("."));
        }

        String fileName = UUID.randomUUID() + extension;

        Path filePath = uploadPath.resolve(fileName);

        Files.copy(file.getInputStream(), filePath);
      

        String imageUrl = "/uploads/profiles/" + fileName;

        user.setProfileImage(imageUrl);
        userRepository.save(user);

        return imageUrl;
    }
}







