package com.example.auth_service.controller;

import com.example.auth_service.dto.AuthResponse;
import com.example.auth_service.dto.LoginRequest;
import com.example.auth_service.dto.RegisterRequest;
import com.example.auth_service.service.AuthService;
import com.example.auth_service.utility.ResponseStructure;
import com.example.auth_service.utility.RestResponseBuilder;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
@AllArgsConstructor
public class AuthController {
    private  AuthService service;
    private  RestResponseBuilder responseBuilder;

    @PostMapping("/register")
    public ResponseEntity<ResponseStructure<AuthResponse>> register(@RequestBody @Valid RegisterRequest registerRequest){
        AuthResponse authResponse = service.register(registerRequest);
        return responseBuilder.success(HttpStatus.OK,"Registered Successfully", authResponse);
    }
    @PostMapping("/login")
    public ResponseEntity<ResponseStructure<AuthResponse>> login(@RequestBody @Valid LoginRequest loginRequest){
        AuthResponse authResponse = service.login(loginRequest);
        return responseBuilder.success(HttpStatus.OK,"Login Successfully", authResponse);
    }

}
