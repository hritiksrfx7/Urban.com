package com.urbancare.service;

import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.util.concurrent.ConcurrentHashMap;
import java.lang.Math;



@Service
public class OtpService {
	private final SecureRandom random  = new SecureRandom();
	
private final ConcurrentHashMap<String, String> otpStoragge = new ConcurrentHashMap<>();
private final ConcurrentHashMap<String, Long> otpExpiry = new ConcurrentHashMap<>();
private final ConcurrentHashMap<String, Long> resendCooldown = new ConcurrentHashMap<>();
private final ConcurrentHashMap<String, Integer> otpAttempts = new ConcurrentHashMap<>();
//Forgot Password OTP Storage
private final ConcurrentHashMap<String, String> forgotOtpStorage = new ConcurrentHashMap<>();
private final ConcurrentHashMap<String, Long> forgotOtpExpiry = new ConcurrentHashMap<>();
private final ConcurrentHashMap<String, Long> forgotResendCooldown = new ConcurrentHashMap<>();
private final ConcurrentHashMap<String, Integer> forgotOtpAttempts = new ConcurrentHashMap<>();
private final ConcurrentHashMap<String, String> resetTokens = new ConcurrentHashMap<>();
private final ConcurrentHashMap<String, Long> resetTokenExpiry = new ConcurrentHashMap<>();
   private final EmailService emailService;
   public OtpService(EmailService emailService) {
	   this.emailService = emailService;
   }

public String generateOtp(String email) {
	long currentTime = System.currentTimeMillis();
	Long lastSentTime = resendCooldown.get(email);
	
	if (lastSentTime != null && currentTime - lastSentTime < 30000){
		long remainingSeconds = (long) Math.ceil(
			    (30000 - (currentTime - lastSentTime)) / 1000.0
			);
		
		throw new RuntimeException("please wait " + remainingSeconds + "seconds before requesting  another otp");
	}
	int number = random.nextInt(1000000);
	String otp = String.valueOf(100000 + random.nextInt(900000));
	otpStoragge.put(email,otp);
	otpExpiry.put(email, System.currentTimeMillis() + (5 * 60 * 1000));
	try {
		emailService.sendOtpEmail(email, otp);
		resendCooldown.put(email, System.currentTimeMillis());
	}catch (RuntimeException e) {
		otpStoragge.remove(email);
		otpExpiry.remove(email);
		throw new RuntimeException("Otp email count not be send. Please try again!", e);
	}
	return otp;
	
}

public boolean verifyOtp(String email, String enteredOtp) {
	String savedOtp = otpStoragge.get(email);
	Long expiryTime = otpExpiry.get(email);
	if(savedOtp ==  null || expiryTime == null) {
		return false;
	}
	
	if(System.currentTimeMillis()> expiryTime) {
		otpStoragge.remove(email);
		otpExpiry.remove(email);
		otpAttempts.remove(email);
		return false;
	}
	int attempts = otpAttempts.getOrDefault(email, 0);
	if(attempts >= 5) {
		otpStoragge.remove(email);
		otpExpiry.remove(email);
		otpAttempts.remove(email);
		return false;
	}
	if(savedOtp.equals(enteredOtp.trim())) {
		otpStoragge.remove(email);
		otpExpiry.remove(email);
		otpAttempts.remove(email);
		return true;
	}
	attempts++;
	otpAttempts.put(email, attempts);
	if (attempts >= 5) {
        otpStoragge.remove(email);
        otpExpiry.remove(email);
        otpAttempts.remove(email);
    }
	return false;
}

public void generateForgotPasswordOtp(String email) {

    long currentTime = System.currentTimeMillis();

    Long lastSentTime = forgotResendCooldown.get(email);

    if (lastSentTime != null && currentTime - lastSentTime < 30000) {

        long remainingSeconds = (long) Math.ceil(
            (30000 - (currentTime - lastSentTime)) / 1000.0
        );

        throw new RuntimeException(
            "Please wait " + remainingSeconds +
            " seconds before requesting another OTP."
        );
    }

    String otp = String.valueOf(100000 + random.nextInt(900000));

    try {
        emailService.sendOtpEmail(email, otp);

        forgotOtpStorage.put(email, otp);
        forgotOtpExpiry.put(email, currentTime + (5 * 60 * 1000));
        forgotResendCooldown.put(email, currentTime);

    } catch (RuntimeException e) {
        throw new RuntimeException(
            "OTP email could not be sent. Please try again!", e
        );
    }
}
public boolean verifyForgotPasswordOtp(String email, String enteredOtp) {

    String savedOtp = forgotOtpStorage.get(email);
    Long expiryTime = forgotOtpExpiry.get(email);

    if (savedOtp == null || expiryTime == null) {
        return false;
    }

    if (System.currentTimeMillis() > expiryTime) {
        forgotOtpStorage.remove(email);
        forgotOtpExpiry.remove(email);
        forgotOtpAttempts.remove(email);
        return false;
    }

    int attempts = forgotOtpAttempts.getOrDefault(email, 0);

    if (attempts >= 5) {
        forgotOtpStorage.remove(email);
        forgotOtpExpiry.remove(email);
        forgotOtpAttempts.remove(email);
        return false;
    }

    if (savedOtp.equals(enteredOtp.trim())) {
        forgotOtpStorage.remove(email);
        forgotOtpExpiry.remove(email);
        forgotOtpAttempts.remove(email);
        return true;
    }

    attempts++;
    forgotOtpAttempts.put(email, attempts);

    if (attempts >= 5) {
        forgotOtpStorage.remove(email);
        forgotOtpExpiry.remove(email);
        forgotOtpAttempts.remove(email);
    }

    return false;
}
public String verifyForgotPasswordOtpAndGenerateToken(
        String email, String enteredOtp) {

    boolean isValid = verifyForgotPasswordOtp(email, enteredOtp);

    if (!isValid) {
        return null;
    }

    String token = java.util.UUID.randomUUID().toString();

    resetTokens.put(token, email);

    resetTokenExpiry.put(
        token,
        System.currentTimeMillis() + (10 * 60 * 1000)
    );

    return token;
}


public boolean validateAndConsumeResetToken(String email, String token) {

    String savedEmail = resetTokens.get(token);
    Long expiry = resetTokenExpiry.get(token);

    if (savedEmail == null || expiry == null) {
        return false;
    }

    if (!savedEmail.equals(email) ||
        System.currentTimeMillis() > expiry) {

        resetTokens.remove(token);
        resetTokenExpiry.remove(token);
        return false;
    }

    resetTokens.remove(token);
    resetTokenExpiry.remove(token);

    return true;
}
}
