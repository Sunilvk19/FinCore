package com.sunil.expense.exceptionhandler;

import com.sunil.expense.utility.ResponseStructure;
import com.sunil.expense.utility.RestResponseBuilder;
import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.List;

@RestControllerAdvice
@AllArgsConstructor
public class FieldErrorExceptionHandler {

    private final RestResponseBuilder restResponseBuilder;

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ResponseStructure<List<String>>> handleFieldErrors(
            MethodArgumentNotValidException ex) {

        List<String> errors = ex.getBindingResult()
                .getFieldErrors()
                .stream()
                .map(FieldError::getDefaultMessage)
                .toList();

        return restResponseBuilder.error(
                HttpStatus.BAD_REQUEST,
                "Invalid Data Input",
                errors
        );
    }
}