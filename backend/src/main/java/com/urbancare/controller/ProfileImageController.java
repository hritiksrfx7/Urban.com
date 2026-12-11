package com.urbancare.controller;

import java.io.IOException;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.urbancare.service.ProfileImageService;
@RestController
@RequestMapping("/api/users")
public class ProfileImageController {
	
	private final ProfileImageService profileImageService;
	 public   ProfileImageController(ProfileImageService profileImageService) {
		this.profileImageService = profileImageService;
	}
	
	@PostMapping("/{userId}/profile-image")
	public ResponseEntity<?> uploadProfile(@PathVariable Long userId, @RequestParam("file") MultipartFile file) throws IOException{
	            String imageUrl = profileImageService.uploadProfileImage(userId, file)	;
	            return ResponseEntity.ok(
	            		Map.of("message", "Profile image uploaded successfully", "profileImage", imageUrl)
	            		);
	}
}
