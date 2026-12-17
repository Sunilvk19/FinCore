package com.sunil.cusotmerservice.controller;

import com.sunil.cusotmerservice.dto.CustomerRequest;
import com.sunil.cusotmerservice.dto.CustomerResponse;
import com.sunil.cusotmerservice.service.CustomerService;
import com.sunil.cusotmerservice.utility.ResponseStructure;
import com.sunil.cusotmerservice.utility.RestResponseBuilder;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.Objects;

@RestController
@RequestMapping("/api/v1/customers")
@RequiredArgsConstructor
public class CustomerController {

    private final RestResponseBuilder responseBuilder;
    private final CustomerService service;

    private Long getAuthUserId(Jwt jwt) {
        return Long.parseLong(Objects.requireNonNull(jwt.getSubject()));
    }

    @PostMapping("/me")
    public ResponseEntity<ResponseStructure<CustomerResponse>> addCustomer(@Valid @RequestBody CustomerRequest request, @AuthenticationPrincipal Jwt jwt) {
        Long authUserId = getAuthUserId(jwt);
        CustomerResponse response = service.addCustomer(request, authUserId);
        return responseBuilder.success(HttpStatus.CREATED, "Customer profile created successfully", response);
    }

    @GetMapping("/me")
    public ResponseEntity<ResponseStructure<CustomerResponse>> getMyProfile(
            @AuthenticationPrincipal Jwt jwt) {
        Long authUserId = getAuthUserId(jwt);
        CustomerResponse response = service.getLoggedInCustomer(authUserId);
        return responseBuilder.success(HttpStatus.OK,"Customer profile found", response);
    }

    @PutMapping("/me")
    public ResponseEntity<ResponseStructure<CustomerResponse>> updateMyProfile(
            @Valid @RequestBody CustomerRequest request,
            @AuthenticationPrincipal Jwt jwt) {
        Long authUserId = getAuthUserId(jwt);
        CustomerResponse response = service.updateLoggedInCustomer(
                request, authUserId);
        return responseBuilder.success(HttpStatus.OK, "Customer profile updated successfully", response);
    }

    // ADMIN ONLY
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping
    public ResponseEntity<ResponseStructure<Page<CustomerResponse>>> getAll(
            @PageableDefault(
                    page = 0,
                    size = 10,
                    sort = "id",
                    direction = Sort.Direction.ASC
            )
            Pageable pageable
    ) {
        Page<CustomerResponse> response = service.getAll(pageable);

        return responseBuilder.success(
                HttpStatus.OK,
                "Customers found",
                response
        );
    }

    // ADMIN ONLY
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/{id}")
    public ResponseEntity<ResponseStructure<CustomerResponse>> getCustomerById(
            @PathVariable Long id
    ) {
        CustomerResponse response = service.getCustomerId(id);

        return responseBuilder.success(
                HttpStatus.OK,
                "Customer found",
                response
        );
    }
}