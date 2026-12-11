package com.urbancare.controller;

import org.springframework.http.ResponseEntity;

import com.urbancare.dto.ForgotPasswordOtpDto;
import com.urbancare.dto.ForgotPasswordRequestDto;

import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;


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
	public OtpController(OtpService otpService , UserRepository userRepository, UserService userService) {
		this.otpService = otpService;
		this.userRepository =userRepository;
		this.userService = userService;
	}
	@PostMapping("/verify/{userId}")
	  public ResponseEntity<String> verifyOtp(@PathVariable Long userId, @RequestBody OtpVerificationDto otpVerificationDto){
		  var user = userRepository.findById(userId);
		  if(user.isEmpty()) {
			  return ResponseEntity.notFound().build();
		  }
		  String email = user.get().getEmail();
		  
		  boolean isValid = otpService.verifyOtp(email, otpVerificationDto.getOtp());
		  if(isValid) {
			  return ResponseEntity.ok("Otp Verified Successfully.");
		  }
		  
		  return ResponseEntity.badRequest().body("Invalid or Expired Otp");
	  }
@PostMapping("/send/{userId}")
public ResponseEntity<String>  sendotp(@PathVariable Long userId){
	var user = userRepository.findById(userId);
	
	if(user.isEmpty()) {
		return ResponseEntity.notFound().build();
				
}
	String email = user.get().getEmail();
	try {
		otpService.generateOtp(email);
		return ResponseEntity.ok("Otp send Successfully to you registered email.");
	} catch (RuntimeException e) {
	    e.printStackTrace();

	    return ResponseEntity.internalServerError()
	            .body("Unable to send OTP: " + e.getMessage());
	}
}

@PostMapping("/forgot-password/send")
public ResponseEntity<String> sendForgotPasswordOtp(
        @RequestBody ForgotPasswordRequestDto request) {

    String email = request.getEmail().trim().toLowerCase();

    var user = userRepository.findByEmail(email);

    if (user.isEmpty()) {
        return ResponseEntity.badRequest()
                .body("No account found with this email.");
    }

    try {
        otpService.generateForgotPasswordOtp(email);

        return ResponseEntity.ok("OTP sent successfully.");

    } catch (RuntimeException e) {
        return ResponseEntity.badRequest().body(e.getMessage());
    }
}


@PostMapping("/forgot-password/verify")
public ResponseEntity<String> verifyForgotPasswordOtp(
        @RequestBody ForgotPasswordOtpDto request) {
	String email = request.getEmail().trim().toLowerCase();
	String token = otpService.verifyForgotPasswordOtpAndGenerateToken(email, request.getOtp());
	if(token == null) {
		return ResponseEntity.badRequest().body("Invalid or Expired OTP.");
	}
	
    
    return ResponseEntity.ok(token);
}

	
	@PutMapping("/reset-password")
	public ResponseEntity<String> resetPassword(
	        @RequestBody ResetPasswordDto dto) {

	    if (dto.getEmail() == null || dto.getToken() == null ||
	            dto.getNewPassword() == null ||
	            dto.getNewPassword().isBlank()) {
	        return ResponseEntity.badRequest()
	                .body("All fields are required");
	    }

	    String email = dto.getEmail().trim().toLowerCase();

	    if (dto.getNewPassword().length() < 8) {
	        return ResponseEntity.badRequest()
	                .body("Password must be at least 8 characters");
	    }

	    boolean validToken = otpService.validateAndConsumeResetToken(
	            email, dto.getToken()
	    );

	    if (!validToken) {
	        return ResponseEntity.badRequest()
	                .body("Invalid or Expired reset Token");
	    }

	    String response = userService.resetPassword(
	            email, dto.getNewPassword()
	    );

	    return ResponseEntity.ok(response);
	}
  
}
