package com.sismop.exception;

import com.sismop.dto.response.MessageResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<?> handleValidationExceptions(MethodArgumentNotValidException ex) {
        Map<String, String> errors = new HashMap<>();
        
        ex.getBindingResult().getAllErrors().forEach((error) -> {
            String fieldName = ((FieldError) error).getField();
            String errorMessage = error.getDefaultMessage();
            errors.put(fieldName, errorMessage);
        });
        
        // Se for erro de CNPJ, mostrar mensagem mais amigável
        if (errors.containsKey("cnpj")) {
            return ResponseEntity.badRequest()
                    .body(new MessageResponse("Por favor, insira um CNPJ válido"));
        }
        
        // Para outros erros, mostrar o primeiro erro
        String firstError = errors.values().iterator().next();
        return ResponseEntity.badRequest()
                .body(new MessageResponse(firstError));
    }
}
