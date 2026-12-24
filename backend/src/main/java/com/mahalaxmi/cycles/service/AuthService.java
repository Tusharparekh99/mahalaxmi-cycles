package com.mahalaxmi.cycles.service;

import com.mahalaxmi.cycles.dto.request.LoginRequest;
import com.mahalaxmi.cycles.dto.response.AuthResponse;
import com.mahalaxmi.cycles.entity.AdminUser;
import com.mahalaxmi.cycles.exception.BadRequestException;
import com.mahalaxmi.cycles.exception.ResourceNotFoundException;
import com.mahalaxmi.cycles.repository.AdminUserRepository;
import com.mahalaxmi.cycles.security.JwtService;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Instant;
import java.util.regex.Pattern;

@Service
public class AuthService {

    private final AdminUserRepository adminRepo;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final BrevoEmailService brevoEmailService;
    private final SecureRandom random = new SecureRandom();

    public AuthService(
            AdminUserRepository adminRepo,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            BrevoEmailService brevoEmailService) {
        this.adminRepo = adminRepo;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.brevoEmailService = brevoEmailService;
    }

    public AuthResponse login(LoginRequest req) {
        String username = req.getUsername().trim();
        AdminUser admin = adminRepo.findByUsernameIgnoreCase("^" + Pattern.quote(username) + "$")
                .orElseThrow(() -> new BadCredentialsException("Invalid credentials"));
        if (!admin.isActive() || !passwordEncoder.matches(req.getPassword(), admin.getPasswordHash())) {
            throw new BadCredentialsException("Invalid credentials");
        }
        String token = jwtService.generateToken(admin.getId(), admin.getName(), req.isRemember());
        return new AuthResponse(token, admin.getId(), admin.getName(), admin.getUsernames());
    }

    public void updatePassword(String adminId, String newPassword) {
        AdminUser admin = adminRepo.findById(adminId)
                .orElseThrow(() -> new ResourceNotFoundException("Admin account not found: " + adminId));
        admin.setPasswordHash(passwordEncoder.encode(newPassword));
        admin.setResetCode(null);
        admin.setResetCodeExpiry(null);
        adminRepo.save(admin);
    }

    public void initiateForgotPassword(String username) {
        if (username == null || username.isBlank()) {
            throw new BadRequestException("Enter your Admin mobile or email");
        }
        AdminUser admin = adminRepo.findByUsernameIgnoreCase("^" + Pattern.quote(username.trim()) + "$")
                .orElseThrow(() -> new ResourceNotFoundException("No Admin account matched that username"));
        String code = String.format("%06d", random.nextInt(1_000_000));
        admin.setResetCode(code);
        admin.setResetCodeExpiry(Instant.now().plusSeconds(900));
        adminRepo.save(admin);
        if (admin.getEmail() != null && !admin.getEmail().isBlank()) {
            brevoEmailService.sendPasswordResetEmail(admin.getEmail(), admin.getName(), code);
        }
    }

    public void confirmPasswordReset(String username, String code, String newPassword) {
        AdminUser admin = adminRepo.findByUsernameIgnoreCase("^" + Pattern.quote(username.trim()) + "$")
                .orElseThrow(() -> new ResourceNotFoundException("Admin not found"));
        if (admin.getResetCode() == null
                || !admin.getResetCode().equals(code.trim())
                || admin.getResetCodeExpiry() == null
                || admin.getResetCodeExpiry().isBefore(Instant.now())) {
            throw new BadRequestException("Invalid or expired reset code");
        }
        admin.setPasswordHash(passwordEncoder.encode(newPassword));
        admin.setResetCode(null);
        admin.setResetCodeExpiry(null);
        adminRepo.save(admin);
    }
}
