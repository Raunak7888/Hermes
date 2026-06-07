package com.chatapp.auth.Auth.service;

import com.chatapp.auth.Auth.dto.LoginUserDto;
import com.chatapp.auth.Auth.dto.SignupUserDto;
import com.chatapp.auth.Auth.dto.VerifyDto;
import com.chatapp.auth.model.User;
import com.chatapp.auth.repository.UserRepository;
import jakarta.mail.MessagingException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class AuthenticationService {

    @Autowired
    private UserRepository userRepo;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private EmailService emailService;

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    @Transactional
    public User signup(SignupUserDto input) {
        String email = input.getEmail().trim().toLowerCase();
        if (userRepo.existsByEmail(email)) {
            throw new RuntimeException("Email already registered.");
        }

        User user = new User(
                input.getUsername().trim(),
                email,
                passwordEncoder.encode(input.getPassword())
        );
        user.setVerificationCode(generateVerificationCode());
        user.setVerificationCodeExpired(LocalDateTime.now().plusMinutes(15));
        user.setEnabled(false);

        User saved = userRepo.save(user);
        sendVerificationEmail(saved);
        return saved;
    }

    @Transactional
    public boolean sendPasswordResetCode(String email) {
        Optional<User> optionalUser = userRepo.findByEmail(email.trim().toLowerCase());
        if (optionalUser.isEmpty()) return false;

        User user = optionalUser.get();
        // Allow resend only if code is expired or not set
        if (user.getPasswordResetCode() != null
                && user.getPasswordResetCodeExpired() != null
                && user.getPasswordResetCodeExpired().isAfter(LocalDateTime.now())) {
            return true; // silently succeed; don't reveal timing
        }

        user.setPasswordResetCode(generateVerificationCode());
        user.setPasswordResetCodeExpired(LocalDateTime.now().plusMinutes(15));
        userRepo.save(user);
        sendPasswordResetEmail(user);
        return true;
    }

    @Transactional
    public boolean resetPassword(String email, String resetCode, String newPassword) {
        Optional<User> optionalUser = userRepo.findByEmail(email.trim().toLowerCase());
        if (optionalUser.isEmpty()) {
            throw new RuntimeException("Invalid request.");
        }

        User user = optionalUser.get();

        if (user.getPasswordResetCode() == null || !user.getPasswordResetCode().equals(resetCode)) {
            throw new RuntimeException("Invalid reset code.");
        }

        if (user.getPasswordResetCodeExpired() == null
                || user.getPasswordResetCodeExpired().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("Reset code expired.");
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        user.setPasswordResetCode(null);
        user.setPasswordResetCodeExpired(null);
        userRepo.save(user);
        return true;
    }

    @Transactional
    public void verifyUser(VerifyDto verifyDto) {
        Optional<User> optionalUser = userRepo.findByEmail(verifyDto.getEmail().trim().toLowerCase());
        if (optionalUser.isEmpty()) {
            throw new RuntimeException("User not found.");
        }

        User user = optionalUser.get();

        if (user.isEnabled()) {
            return; // already verified
        }

        if (user.getVerificationCode() == null
                || !user.getVerificationCode().equals(verifyDto.getVerificationCode())) {
            throw new RuntimeException("Invalid verification code.");
        }

        if (user.getVerificationCodeExpired() == null
                || user.getVerificationCodeExpired().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("Verification code expired.");
        }

        user.setEnabled(true);
        user.setVerificationCode(null);
        user.setVerificationCodeExpired(null);
        userRepo.save(user);
    }

    @Transactional
    public void resendVerificationCode(String email) {
        Optional<User> optionalUser = userRepo.findByEmail(email.trim().toLowerCase());
        if (optionalUser.isEmpty()) {
            throw new RuntimeException("User not found.");
        }

        User user = optionalUser.get();
        if (user.isEnabled()) {
            throw new RuntimeException("Account already verified.");
        }

        user.setVerificationCode(generateVerificationCode());
        user.setVerificationCodeExpired(LocalDateTime.now().plusMinutes(15));
        userRepo.save(user);
        sendVerificationEmail(user);
    }

    public User authenticate(LoginUserDto dto) {
        Optional<User> optionalUser = userRepo.findByEmail(dto.getEmail().trim().toLowerCase());

        // Constant-time failure to prevent user enumeration
        if (optionalUser.isEmpty()) {
            passwordEncoder.matches(dto.getPassword(), "$2a$12$dummy.hash.to.prevent.timing.attacks");
            throw new RuntimeException("Invalid credentials.");
        }

        User user = optionalUser.get();

        if (!passwordEncoder.matches(dto.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid credentials.");
        }

        if (!user.isEnabled()) {
            throw new RuntimeException("Account not verified. Check your email.");
        }

        return user;
    }

    private String generateVerificationCode() {
        return String.format("%06d", SECURE_RANDOM.nextInt(1_000_000));
    }

    private void sendVerificationEmail(User user) {
        try {
            emailService.sendVerificationEmail(
                    user.getEmail(),
                    "Account Verification",
                    buildVerificationHtml(user.getVerificationCode())
            );
        } catch (MessagingException e) {
            throw new RuntimeException("Failed to send verification email.", e);
        }
    }

    private void sendPasswordResetEmail(User user) {
        try {
            emailService.sendVerificationEmail(
                    user.getEmail(),
                    "Password Reset Request",
                    buildPasswordResetHtml(user.getPasswordResetCode())
            );
        } catch (MessagingException e) {
            throw new RuntimeException("Failed to send reset email.", e);
        }
    }

    private String buildVerificationHtml(String code) {
        return "<html><body style='font-family:Arial,sans-serif;'>"
                + "<div style='background:#f5f5f5;padding:20px;'>"
                + "<h2>Verify your account</h2>"
                + "<p>Your verification code:</p>"
                + "<h3 style='color:#007bff;letter-spacing:4px;'>" + code + "</h3>"
                + "<p>Expires in 15 minutes.</p>"
                + "</div></body></html>";
    }

    private String buildPasswordResetHtml(String code) {
        return "<html><body style='font-family:Arial,sans-serif;'>"
                + "<div style='background:#f5f5f5;padding:20px;'>"
                + "<h2>Password Reset</h2>"
                + "<p>Your reset code:</p>"
                + "<h3 style='color:#007bff;letter-spacing:4px;'>" + code + "</h3>"
                + "<p>Expires in 15 minutes. If you did not request this, ignore this email.</p>"
                + "</div></body></html>";
    }
}