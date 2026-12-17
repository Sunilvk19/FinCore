package com.sunil.expense.exceptionhandler;

import com.sunil.expense.exception.TransactionAlreadyExistsException;
import com.sunil.expense.exception.TransactionNotFoundException;
import com.sunil.expense.utility.ResponseStructure;
import com.sunil.expense.utility.RestResponseBuilder;
import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
@AllArgsConstructor
public class ExpenseExceptionHandler {

    private final RestResponseBuilder responseBuilder;

    @ExceptionHandler(TransactionNotFoundException.class)
    public ResponseEntity<ResponseStructure<Object>>  handleTransactionNotFoundException(TransactionNotFoundException exception){
        return responseBuilder.error(
                HttpStatus.NOT_FOUND,
                exception.getMessage(),
                null
        );
    }
    @ExceptionHandler(TransactionAlreadyExistsException.class)
    public ResponseEntity<ResponseStructure<Object>> handleTransactionAlreadyExists(TransactionAlreadyExistsException exception){
        return responseBuilder.error(
                HttpStatus.CONFLICT,
                exception.getMessage(),
                null
        );
    }
}
