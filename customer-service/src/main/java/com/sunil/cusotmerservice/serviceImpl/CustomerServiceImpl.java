package com.sunil.cusotmerservice.serviceImpl;

import com.sunil.cusotmerservice.dto.CustomerRequest;
import com.sunil.cusotmerservice.dto.CustomerResponse;
import com.sunil.cusotmerservice.entity.Customer;
import com.sunil.cusotmerservice.enums.CustomerStatus;
import com.sunil.cusotmerservice.excpetion.CustomerAlreadyExistsException;
import com.sunil.cusotmerservice.excpetion.CustomerIsNotFoundException;
import com.sunil.cusotmerservice.repository.CustomerRepository;
import com.sunil.cusotmerservice.service.CustomerService;

import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Service
@RequiredArgsConstructor
public class CustomerServiceImpl implements CustomerService {

    private final CustomerRepository repository;

    private CustomerResponse toResponse(Customer customer) {
        return new CustomerResponse(
                customer.getId(),
                customer.getFirstName(),
                customer.getLastName(),
                customer.getPhoneNumber(),
                customer.getDateOfBirth(),
                customer.getAddress(),
                customer.getPreferredCurrency(),
                customer.getTimeZone(),
                customer.getStatus(),
                customer.getCreatedAt(),
                customer.getUpdatedAt()
        );
    }
    private String normalizeRequiredText(String value){
        if(value == null || value.isBlank()){
            throw new IllegalArgumentException("Required text cannot be blank");
        }
        return value.trim();
    }
    private String normalizePhone(String phoneNumber) {
        if (phoneNumber == null || phoneNumber.isBlank()) {
            return null;
        }
        return phoneNumber.trim();
    }

    private String normalizeOptionalText(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }
    private Customer findCustomerByAuthUserId(Long authUserId){
        return repository.findByAuthUserId(authUserId)
                .orElseThrow(()-> new CustomerIsNotFoundException("Customer Profile not found"));
    }

    @Override
    @Transactional
    public CustomerResponse addCustomer(CustomerRequest request, Long authUserId) {

        if (repository.existsByAuthUserId(authUserId)) {
            throw new CustomerAlreadyExistsException(
                    "Customer profile already exists for this account"
            );
        }

        String phone = normalizePhone(request.phoneNumber());

        if (phone != null && repository.existsByPhoneNumber(phone)) {
            throw new CustomerAlreadyExistsException(
                    "Customer already exists with this phone number"
            );
        }

        Customer customer = Customer.builder()
                .authUserId(authUserId)
                .firstName(normalizeRequiredText(request.firstName()))
                .lastName(normalizeRequiredText(request.lastName()))
                .phoneNumber(phone)
                .dateOfBirth(request.dateOfBirth())
                .address(normalizeOptionalText(request.address()))
                .preferredCurrency("INR")
                .timeZone("Asia/Kolkata")
                .status(CustomerStatus.ACTIVE)
                .build();

        Customer savedCustomer = repository.save(customer);

        return toResponse(savedCustomer);
    }

    @Override
    @Transactional(readOnly = true)
    public CustomerResponse getLoggedInCustomer(Long authUserId) {
        Customer customer = findCustomerByAuthUserId(authUserId);
        return toResponse(customer);
    }

    @Override
    @Transactional
    public CustomerResponse updateLoggedInCustomer(
            CustomerRequest request,
            Long authUserId
    ) {

        Customer customer = findCustomerByAuthUserId(authUserId);
        String phone = normalizePhone(request.phoneNumber());

        if (phone != null &&
                repository.existsByPhoneNumberAndIdNot(
                        phone, customer.getId()
                )) {
            throw new CustomerAlreadyExistsException(
                    "Phone number already exists"
            );
        }

        customer.setFirstName(normalizeRequiredText(request.firstName()));
        customer.setLastName(normalizeRequiredText(request.lastName()));
        customer.setPhoneNumber(phone);
        customer.setDateOfBirth(request.dateOfBirth());
        customer.setAddress(normalizeOptionalText(request.address()));
        Customer updatedCustomer = repository.saveAndFlush(customer);
        return toResponse(updatedCustomer);
    }

    // Admin-only operation. Protect it in the controller/security config.
    @Override
    @Transactional(readOnly = true)
    public Page<CustomerResponse> getAll(Pageable pageable) {
        return repository.findAll(pageable)
                .map(this::toResponse);
    }

    // Admin-only operation. Protect it in the controller/security config.
    @Override
    @Transactional(readOnly = true)
    public CustomerResponse getCustomerId(Long id) {

        Customer customer = repository.findById(id)
                .orElseThrow(() ->
                        new CustomerIsNotFoundException(
                                "Customer not found"
                        )
                );

        return toResponse(customer);
    }
}