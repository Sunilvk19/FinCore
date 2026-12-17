package com.sunil.cusotmerservice.service;

import com.sunil.cusotmerservice.dto.CustomerRequest;
import com.sunil.cusotmerservice.dto.CustomerResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface CustomerService {

    CustomerResponse addCustomer(
            CustomerRequest request,
            Long authUserId
    );

    CustomerResponse getLoggedInCustomer(Long authUserId);

    CustomerResponse updateLoggedInCustomer(
            CustomerRequest request,
            Long authUserId
    );

    Page<CustomerResponse> getAll(Pageable pageable);

    CustomerResponse getCustomerId(Long id);
}