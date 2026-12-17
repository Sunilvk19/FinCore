package com.example.auth_service.exceptionhandler;

import com.example.auth_service.exception.EmailAlreadyExistsException;
import com.example.auth_service.exception.PasswordMissMatchException;
import com.example.auth_service.exception.UserNotFoundException;
import com.example.auth_service.utility.ResponseStructure;
import com.example.auth_service.utility.RestResponseBuilder;
import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.AuthenticationException;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
@AllArgsConstructor
public class AuthExceptionHandler {

    private final RestResponseBuilder restResponseBuilder;

    @ExceptionHandler(EmailAlreadyExistsException.class)
    public ResponseEntity<ResponseStructure<Object>> handleEmailAlreadyExists(EmailAlreadyExistsException ex) {
        return restResponseBuilder.error(HttpStatus.CONFLICT, ex.getMessage(), null);
    }

    @ExceptionHandler(PasswordMissMatchException.class)
    public ResponseEntity<ResponseStructure<Object>> handlePasswordMissMatch(PasswordMissMatchException ex) {
        return restResponseBuilder.error(HttpStatus.BAD_REQUEST, ex.getMessage(), null);
    }

    @ExceptionHandler(UserNotFoundException.class)
    public ResponseEntity<ResponseStructure<Object>> handleUserNotFound(UserNotFoundException ex) {
        return restResponseBuilder.error(HttpStatus.NOT_FOUND, ex.getMessage(), null);
    }

    @ExceptionHandler(AuthenticationException.class)
    public ResponseEntity<ResponseStructure<Object>> handleAuthenticationFailure(AuthenticationException ex) {
        return restResponseBuilder.error(HttpStatus.UNAUTHORIZED, "Invalid email or password", null);
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ResponseStructure<Object>> handleUnreadable(HttpMessageNotReadableException ex) {
        return restResponseBuilder.error(HttpStatus.BAD_REQUEST, "Invalid request body", null);
    }
    @ExceptionHandler(IllegalAccessException.class)
    public ResponseEntity<ResponseStructure<Object>> handleEmail(HttpMessageNotReadableException ex){
        return restResponseBuilder.error(HttpStatus.CONFLICT, ex.getMessage(), null);
    }
}
