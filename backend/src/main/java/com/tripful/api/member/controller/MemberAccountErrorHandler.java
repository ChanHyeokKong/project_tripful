package com.tripful.api.member.controller;

import java.sql.SQLException;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import javax.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.NestedExceptionUtils;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice(assignableTypes = MemberAccountController.class)
class MemberAccountErrorHandler {
    private static final Logger log = LoggerFactory.getLogger(MemberAccountErrorHandler.class);

    @ExceptionHandler(MethodArgumentNotValidException.class)
    ResponseEntity<Map<String, Object>> invalidInput(MethodArgumentNotValidException ex) {
        Map<String, Object> body = error("INVALID_INPUT");
        body.put("fields", ex.getBindingResult().getFieldErrors().stream()
                .map(field -> field.getField() + ": " + field.getDefaultMessage())
                .distinct().collect(Collectors.toList()));
        return ResponseEntity.badRequest().body(body);
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    ResponseEntity<Map<String, Object>> invalidJson() {
        return ResponseEntity.badRequest().body(error("INVALID_JSON"));
    }

    @ExceptionHandler(org.springframework.web.server.ResponseStatusException.class)
    ResponseEntity<Map<String, Object>> requestRejected(org.springframework.web.server.ResponseStatusException ex) {
        String code = ex.getStatus() == HttpStatus.CONFLICT ? "EMAIL_ALREADY_REGISTERED" : "UNAUTHORIZED";
        return ResponseEntity.status(ex.getStatus()).body(error(code));
    }

    @ExceptionHandler(RuntimeException.class)
    ResponseEntity<Map<String, Object>> unexpected(RuntimeException ex, HttpServletRequest request) {
        String errorId = UUID.randomUUID().toString();
        Throwable cause = NestedExceptionUtils.getMostSpecificCause(ex);
        StackTraceElement[] stack = cause.getStackTrace();
        String sqlState = cause instanceof SQLException ? ((SQLException) cause).getSQLState() : null;
        log.error("Account request failed: errorId={} method={} path={} exception={} cause={} sqlState={} at={}",
                errorId, request.getMethod(), request.getRequestURI(), ex.getClass().getName(),
                cause.getClass().getName(), sqlState, stack.length == 0 ? "unknown" : stack[0]);
        Map<String, Object> body = error("INTERNAL_ERROR");
        body.put("errorId", errorId);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(body);
    }

    private Map<String, Object> error(String code) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("code", code);
        return body;
    }
}
