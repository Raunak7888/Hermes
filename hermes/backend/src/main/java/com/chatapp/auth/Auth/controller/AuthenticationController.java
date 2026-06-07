package com.chatapp.auth.Auth.controller;

import com.chatapp.auth.Auth.Responses.LoginResponse;
import com.chatapp.auth.Auth.dto.LoginUserDto;
import com.chatapp.auth.Auth.dto.ResetDto;
import com.chatapp.auth.Auth.dto.SignupUserDto;
import com.chatapp.auth.Auth.dto.VerifyDto;
import com.chatapp.auth.Auth.service.AuthenticationService;
import com.chatapp.auth.Auth.service.JwtService;
import com.chatapp.auth.chatapp.DTO.UserDataDto;
import com.chatapp.auth.chatapp.service.CurrentUserService;
import com.chatapp.auth.chatapp.service.GetUserDataService;
import com.chatapp.auth.model.User;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/auth")
public class AuthenticationController {

    private static final Logger logger = LoggerFactory.getLogger(AuthenticationController.class);

    private final JwtService jwtService;
    private final AuthenticationService authenticationService;
    private final CurrentUserService currentUserService;
    private final GetUserDataService getUserDataService;

    public AuthenticationController(
            JwtService jwtService,
            AuthenticationService authenticationService,
            CurrentUserService currentUserService,
            GetUserDataService getUserDataService
    ) {
        this.jwtService = jwtService;
        this.authenticationService = authenticationService;
        this.currentUserService = currentUserService;
        this.getUserDataService = getUserDataService;
    }

    @PostMapping("/signup")
    public ResponseEntity<Map<String, String>> register(@Valid @RequestBody SignupUserDto dto) {
        authenticationService.signup(dto);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of("message", "Registration successful. Check your email."));
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginUserDto dto) {
        User authenticatedUser = authenticationService.authenticate(dto);
        String token = jwtService.generateToken(authenticatedUser);
        return ResponseEntity.ok(new LoginResponse(token, jwtService.getExpirationTime()));
    }

    @PostMapping("/verify")
    public ResponseEntity<Map<String, String>> verifyUser(@Valid @RequestBody VerifyDto verifyDto) {
        try {
            authenticationService.verifyUser(verifyDto);
            return ResponseEntity.ok(Map.of("message", "Account verified successfully."));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/resend")
    public ResponseEntity<Map<String, String>> resendVerificationCode(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        if (email == null || email.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Email is required."));
        }
        try {
            authenticationService.resendVerificationCode(email);
            return ResponseEntity.ok(Map.of("message", "Verification code sent."));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/forget")
    public ResponseEntity<Map<String, String>> forgetPassword(@RequestBody Map<String, String> payload) {
        String email = payload.get("email");
        if (email == null || email.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Email is required."));
        }
        // Always return success to prevent user enumeration
        authenticationService.sendPasswordResetCode(email);
        return ResponseEntity.ok(Map.of("message", "If that email exists, a reset code has been sent."));
    }

    @PostMapping("/reset")
    public ResponseEntity<Map<String, String>> resetPassword(@Valid @RequestBody ResetDto resetDto) {
        try {
            authenticationService.resetPassword(
                    resetDto.getEmail(),
                    resetDto.getPasswordResetCode(),
                    resetDto.getNewPassword()
            );
            return ResponseEntity.ok(Map.of("message", "Password reset successfully."));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/Data/UserData")
    public ResponseEntity<UserDataDto> getUserData(@RequestParam Long userId) {
        UserDataDto data = getUserDataService.getUserData(userId);
        if (data == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(data);
    }

    @GetMapping("/Data/Search")
    public ResponseEntity<List<Object>> searchUsersAndGroups(@RequestParam String query) {
        if (query == null || query.isBlank() || query.length() > 100) {
            return ResponseEntity.badRequest().build();
        }
        return ResponseEntity.ok(getUserDataService.searchUsersAndGroups(query.trim()));
    }

    // Secure: use the authenticated principal from SecurityContext, not query param token
    @GetMapping("/api/user")
    public ResponseEntity<Map<String, Long>> getCurrentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        String username = auth.getName();
        Long userId = currentUserService.getCurrentUserIdWithUsername(username);
        return ResponseEntity.ok(Map.of("userId", userId));
    }
}