
    package com.urbancare.security;

    import java.time.Instant;
    import java.time.temporal.ChronoUnit;
    import java.util.Date;
    import java.util.Locale;

    import javax.crypto.SecretKey;

    import org.springframework.beans.factory.annotation.Value;
    import org.springframework.stereotype.Service;

    import io.jsonwebtoken.Claims;
    import io.jsonwebtoken.Jwts;
    import io.jsonwebtoken.io.Decoders;
    import io.jsonwebtoken.security.Keys;

    @Service
    public class JwtService {

        private final SecretKey secretKey;

        public JwtService(
                @Value("${app.jwt.secret}") String secret) {

            if (secret == null || secret.isBlank()) {
                throw new IllegalArgumentException(
                    "JWT secret is missing in application.properties"
                );
            }

            try {
                byte[] keyBytes = Decoders.BASE64.decode(secret);
                this.secretKey = Keys.hmacShaKeyFor(keyBytes);
            } catch (Exception e) {
                throw new IllegalArgumentException(
                    "Invalid JWT secret. Provide a valid Base64 secret of at least 32 bytes.",
                    e
                );
            }
        }

        // GENERATE TOKEN
        public String generateToken(String email, String role) {

            String normalizedRole = role.trim()
                    .toUpperCase(Locale.ROOT);

            if (normalizedRole.startsWith("ROLE_")) {
                normalizedRole = normalizedRole.substring(5);
            }

            Instant now = Instant.now();

            return Jwts.builder()
                    .subject(email)
                    .claim("role", normalizedRole)
                    .issuedAt(Date.from(now))
                    .expiration(
                        Date.from(now.plus(24, ChronoUnit.HOURS))
                    )
                    .signWith(secretKey)
                    .compact();
        }

        // EXTRACT ALL CLAIMS
        private Claims extractAllClaims(String token) {

            return Jwts.parser()
                    .verifyWith(secretKey)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
        }

        // EXTRACT EMAIL
        public String extractEmail(String token) {

            return extractAllClaims(token).getSubject();
        }

        // EXTRACT ROLE
        public String extractRole(String token) {

            return extractAllClaims(token)
                    .get("role", String.class);
        }

        // CHECK TOKEN VALIDITY
        public boolean isTokenValid(String token, String email) {

            try {
                String tokenEmail = extractEmail(token);

                return tokenEmail != null
                        && tokenEmail.equalsIgnoreCase(email);

            } catch (Exception e) {
                return false;
            }
        }
    }
