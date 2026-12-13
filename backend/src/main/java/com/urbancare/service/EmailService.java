package com.urbancare.service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final ObjectProvider<JavaMailSender> mailSender;
    private final String brevoApiKey;
    private final String fromEmail;
    private final String fromName;
    private final HttpClient http = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    public EmailService(ObjectProvider<JavaMailSender> mailSender,
                        @Value("${app.mail.brevo-api-key:}") String brevoApiKey,
                        @Value("${app.mail.from:}") String fromEmail,
                        @Value("${app.mail.from-name:UrbanCare}") String fromName) {
        this.mailSender = mailSender;
        this.brevoApiKey = brevoApiKey == null ? "" : brevoApiKey.trim();
        this.fromEmail = fromEmail == null ? "" : fromEmail.trim();
        this.fromName = fromName;
    }

    public void sendOtpEmail(String toEmail, String otp) {
        String subject = "Urbancare - Email Verification Otp";
        String text = "Your Urbancare verification Otp is: " + otp
                + "\n\nThis Otp is valid for 5 min";

        try {
            if (!brevoApiKey.isEmpty()) {
                sendViaBrevo(toEmail, subject, text);
            } else {
                sendViaSmtp(toEmail, subject, text);
            }
        } catch (RuntimeException e) {
            // This line is visible in Render > Logs
            log.error("OTP EMAIL FAILED (to={}): {}", toEmail, e.getMessage());
            throw e;
        }
    }

    private void sendViaSmtp(String to, String subject, String text) {
        JavaMailSender sender = mailSender.getIfAvailable();
        if (sender == null) {
            throw new RuntimeException("Mail is not configured");
        }
        SimpleMailMessage message = new SimpleMailMessage();
        if (!fromEmail.isEmpty()) {
            message.setFrom(fromEmail);
        }
        message.setTo(to);
        message.setSubject(subject);
        message.setText(text);
        sender.send(message);
    }

    private void sendViaBrevo(String to, String subject, String text) {
        if (fromEmail.isEmpty()) {
            throw new RuntimeException(
                    "MAIL_FROM is not set (must be a sender verified in Brevo)");
        }
        String body = "{"
                + "\"sender\":{\"name\":\"" + esc(fromName) + "\",\"email\":\"" + esc(fromEmail) + "\"},"
                + "\"to\":[{\"email\":\"" + esc(to) + "\"}],"
                + "\"subject\":\"" + esc(subject) + "\","
                + "\"textContent\":\"" + esc(text) + "\""
                + "}";
        try {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create("https://api.brevo.com/v3/smtp/email"))
                    .timeout(Duration.ofSeconds(15))
                    .header("accept", "application/json")
                    .header("content-type", "application/json")
                    .header("api-key", brevoApiKey)
                    .POST(HttpRequest.BodyPublishers.ofString(body))
                    .build();
            HttpResponse<String> res = http.send(request, HttpResponse.BodyHandlers.ofString());
            if (res.statusCode() < 200 || res.statusCode() >= 300) {
                throw new RuntimeException("Brevo error " + res.statusCode() + ": " + res.body());
            }
            log.info("OTP email sent via Brevo to {}", to);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new RuntimeException("Email sending interrupted", e);
        } catch (java.io.IOException e) {
            throw new RuntimeException("Email sending failed: " + e.getMessage(), e);
        }
    }

    private static String esc(String s) {
        StringBuilder sb = new StringBuilder();
        for (char c : s.toCharArray()) {
            switch (c) {
                case '"': sb.append("\\\""); break;
                case '\\': sb.append("\\\\"); break;
                case '\n': sb.append("\\n"); break;
                case '\r': break;
                case '\t': sb.append("\\t"); break;
                default: sb.append(c);
            }
        }
        return sb.toString();
    }
}