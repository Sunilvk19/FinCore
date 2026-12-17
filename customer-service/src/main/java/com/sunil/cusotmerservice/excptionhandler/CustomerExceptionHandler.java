
package com.sunil.cusotmerservice.excptionhandler;

import com.sunil.cusotmerservice.excpetion.CustomerAlreadyExistsException;
import com.sunil.cusotmerservice.excpetion.CustomerIsNotFoundException;
import com.sunil.cusotmerservice.utility.ResponseStructure;
import com.sunil.cusotmerservice.utility.RestResponseBuilder;

import lombok.AllArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
@AllArgsConstructor
public class CustomerExceptionHandler {

    private final RestResponseBuilder restResponseBuilder;

    @ExceptionHandler(CustomerIsNotFoundException.class)
    public ResponseEntity<ResponseStructure<Object>>
    handleCustomerIsNotFoundException(CustomerIsNotFoundException ex) {

        return restResponseBuilder.error(
                HttpStatus.NOT_FOUND,
                ex.getMessage(),
                null
        );
    }

    @ExceptionHandler(CustomerAlreadyExistsException.class)
    public ResponseEntity<ResponseStructure<Object>>
    handleCustomerAlreadyExistsException(CustomerAlreadyExistsException ex) {

        return restResponseBuilder.error(
                HttpStatus.CONFLICT,
                ex.getMessage(),
                null
        );
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ResponseStructure<Object>>
    handleIllegalArgumentException(IllegalArgumentException ex) {

        return restResponseBuilder.error(
                HttpStatus.BAD_REQUEST,
                ex.getMessage(),
                null
        );
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ResponseStructure<Object>>
    handleValidationException(MethodArgumentNotValidException ex) {

        String message = ex.getBindingResult()
                .getFieldErrors()
                .stream()
                .findFirst()
                .map(error -> error.getDefaultMessage())
                .orElse("Validation failed");

        return restResponseBuilder.error(
                HttpStatus.BAD_REQUEST,
                message,
                null
        );
    }
}
