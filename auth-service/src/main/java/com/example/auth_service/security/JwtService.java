package com.example.auth_service.security;

import com.example.auth_service.entity.User;
import io.jsonwebtoken.Jwts;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.security.PrivateKey;
import java.time.Instant;
import java.util.Date;

@Service
public class JwtService {

    private final PrivateKey privateKey;
    private final long expirationMinutes;

    public JwtService(PrivateKey privateKey, @Value("${jwt.expiration-minutes:30}") long expirationMinutes) {
        if (expirationMinutes <= 0) {
            throw new IllegalArgumentException("JWT expiration must be greater than zero");
        }
        this.privateKey = privateKey;
        this.expirationMinutes = expirationMinutes;
    }

    public String generateAccessToken(User user) {

        Instant now = Instant.now();
        Instant expiry = now.plusSeconds(expirationMinutes * 60);

        return Jwts.builder()
                .subject(String.valueOf(user.getId()))
                .claim("role", user.getRole().name())
                .issuedAt(Date.from(now))
                .expiration(Date.from(expiry))
                .signWith(privateKey)
                .compact();
    }
}