package com.example.auth_service.serviceImpl;

import com.example.auth_service.dto.*;
import com.example.auth_service.entity.User;
import com.example.auth_service.enums.Role;
import com.example.auth_service.exception.EmailAlreadyExistsException;
import com.example.auth_service.exception.PasswordMissMatchException;
import com.example.auth_service.exception.UserNotFoundException;
import com.example.auth_service.repository.AuthRepository;
import com.example.auth_service.security.JwtService;
import com.example.auth_service.service.AuthService;
import lombok.AllArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Locale;

@Service
@AllArgsConstructor
public class AuthServiceImpl implements AuthService {
    private final AuthRepository repository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final EmailService emailService;
    private final AuthenticationManager authenticationManager;
    @Override
    public AuthResponse register(RegisterRequest registerRequest) {
        if (!registerRequest.password().equals(registerRequest.confirmPassword())) {
            throw new PasswordMissMatchException("Passwords do not match");
        }
        String email = registerRequest.email().trim().toLowerCase();
        if (repository.existsByEmail(email)) {
            throw new EmailAlreadyExistsException("Email already exists");
        }
        User user = new User();
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(registerRequest.password()));
        user.setRole(Role.CUSTOMER);
        user = repository.save(user);
        String token = jwtService.generateAccessToken(user);
        UserResponse userResponse = new UserResponse(
                user.getId(),
                user.getEmail(),
                user.getRole()
        );
        emailService.sendEmail(
                user.getEmail(),
                "Welcome to FinCore",
                "Hello " + user.getEmail() +
                        ", your FinCore registration was successful!"
        );
        return new AuthResponse(token, userResponse);
    }

    @Override
    public AuthResponse login(LoginRequest loginRequest) {
        String email = loginRequest.email()
                .trim().toLowerCase(Locale.ROOT);
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        email,
                        loginRequest.password()
                )
        );

        User user = repository.findByEmail(email);
        if (user == null) {
            throw new UserNotFoundException("User not found");
        }

        String token = jwtService.generateAccessToken(user);

        UserResponse userResponse = new UserResponse(
                user.getId(),
                user.getEmail(),
                user.getRole()
        );
        return new AuthResponse(token, userResponse);
    }
}
