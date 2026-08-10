package com.pgplatform.service;

import com.pgplatform.dto.AuthResponse;
import com.pgplatform.dto.LoginRequest;
import com.pgplatform.dto.RegisterRequest;
import com.pgplatform.entity.User;
import com.pgplatform.repository.UserRepository;
import com.pgplatform.security.JwtTokenProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtTokenProvider tokenProvider;

    @Autowired
    private AuthenticationManager authenticationManager;

    @Transactional
    public User register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email address already in use.");
        }

        User user = User.builder()
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName())
                .phone(request.getPhone())
                .role(request.getRole().toUpperCase()) // TENANT, OWNER, ADMIN
                .collegeName(request.getCollegeName())
                .profilePicUrl(request.getProfilePicUrl() != null ? request.getProfilePicUrl() : "https://api.dicebear.com/7.x/adventurer/svg?seed=" + request.getFullName().replaceAll("\\s", ""))
                .isVerified(false)
                .build();

        return userRepository.save(user);
    }

    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        String token = tokenProvider.generateToken(authentication, user.getId(), user.getRole(), user.getFullName());

        return new AuthResponse(
                token,
                user.getId(),
                user.getEmail(),
                user.getFullName(),
                user.getRole(),
                user.isVerified(),
                user.getProfilePicUrl()
        );
    }

    @Transactional
    public boolean verifyEmail(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setVerified(true);
        userRepository.save(user);
        return true;
    }

    private final String mockToken = "mock-reset-token-123456";

    @Transactional(readOnly = true)
    public void forgotPassword(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User with email " + email + " does not exist"));

        // Output mock email container with reset link to backend logs
        System.out.println("\n==================================================");
        System.out.println("PASSWORD RESET EMAIL LOG (MOCK)");
        System.out.println("To: " + email);
        System.out.println("Token: " + mockToken);
        System.out.println("Click this link to reset password:");
        System.out.println("http://localhost:5173/reset-password?email=" + email + "&token=" + mockToken);
        System.out.println("==================================================\n");
    }

    @Transactional
    public void resetPassword(String email, String token, String newPassword) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!mockToken.equals(token)) {
            throw new RuntimeException("Invalid or expired password reset token.");
        }

        user.setPasswordHash(passwordEncoder.encode(newPassword));
        userRepository.save(user);
    }
}
