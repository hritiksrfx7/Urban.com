package com.urbancare.service;

import java.io.IOException;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.urbancare.entity.User;
import com.urbancare.repository.UserRepository;

@Service
public class ProfileImageService {

    private final UserRepository userRepository;

    private final FileStorageService fileStorageService;

    public ProfileImageService(UserRepository userRepository,
                               FileStorageService fileStorageService) {
        this.userRepository = userRepository;
        this.fileStorageService = fileStorageService;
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

        String imageUrl = fileStorageService.saveImage(file);

        user.setProfileImage(imageUrl);
        userRepository.save(user);

        return imageUrl;
    }
}