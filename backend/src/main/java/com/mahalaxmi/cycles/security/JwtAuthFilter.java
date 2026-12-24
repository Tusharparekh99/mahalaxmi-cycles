package com.mahalaxmi.cycles.security;

import com.mahalaxmi.cycles.entity.AdminUser;
import com.mahalaxmi.cycles.repository.AdminUserRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

@Component
public class JwtAuthFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final AdminUserRepository adminRepo;

    public JwtAuthFilter(JwtService jwtService, AdminUserRepository adminRepo) {
        this.jwtService = jwtService;
        this.adminRepo = adminRepo;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7).trim();
            try {
                String adminId = jwtService.extractAdminId(token);
                if (adminId != null && SecurityContextHolder.getContext().getAuthentication() == null) {
                    AdminUser admin = adminRepo.findById(adminId).orElse(null);
                    if (admin != null && admin.isActive()) {
                        var auth = new UsernamePasswordAuthenticationToken(
                                admin,
                                null,
                                List.of(new SimpleGrantedAuthority("ROLE_ADMIN"))
                        );
                        auth.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                        SecurityContextHolder.getContext().setAuthentication(auth);
                    }
                }
            } catch (Exception ignored) {
                // Invalid or expired JWT leaves SecurityContext unauthenticated
            }
        }
        filterChain.doFilter(request, response);
    }
}
