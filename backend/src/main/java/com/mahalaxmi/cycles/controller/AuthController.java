package com.mahalaxmi.cycles.controller;

import com.mahalaxmi.cycles.dto.request.LoginRequest;
import com.mahalaxmi.cycles.dto.request.PasswordUpdateRequest;
import com.mahalaxmi.cycles.dto.response.AdminBootstrapResponse;
import com.mahalaxmi.cycles.dto.response.ApiResponse;
import com.mahalaxmi.cycles.dto.response.AuthResponse;
import com.mahalaxmi.cycles.entity.AdminUser;
import com.mahalaxmi.cycles.mapper.DtoMapper;
import com.mahalaxmi.cycles.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final DtoMapper mapper;

    public AuthController(AuthService authService, DtoMapper mapper) {
        this.authService = authService;
        this.mapper = mapper;
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(@Valid @RequestBody LoginRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Signed in", authService.login(req)));
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<AdminBootstrapResponse.AdminSummaryDto>> me(@AuthenticationPrincipal AdminUser admin) {
        return ResponseEntity.ok(ApiResponse.ok(mapper.toAdminSummary(admin)));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<ApiResponse<Void>> forgotPassword(@RequestBody Map<String, String> body) {
        authService.initiateForgotPassword(body.get("username"));
        return ResponseEntity.ok(ApiResponse.ok("Reset code sent to Admin email (if configured).", null));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<ApiResponse<Void>> resetPassword(@RequestBody Map<String, String> body) {
        authService.confirmPasswordReset(body.get("username"), body.get("code"), body.get("newPassword"));
        return ResponseEntity.ok(ApiResponse.ok("Password updated successfully.", null));
    }

    @PutMapping("/admins/{id}/password")
    public ResponseEntity<ApiResponse<Void>> updatePassword(@PathVariable String id, @Valid @RequestBody PasswordUpdateRequest req) {
        authService.updatePassword(id, req.getNewPassword());
        return ResponseEntity.ok(ApiResponse.ok("Admin password updated.", null));
    }
}
