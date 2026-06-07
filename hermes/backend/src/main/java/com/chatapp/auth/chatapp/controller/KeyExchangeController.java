package com.chatapp.auth.chatapp.controller;

import com.chatapp.auth.chatapp.DTO.PublicKeyDTO;
import com.chatapp.auth.chatapp.service.KeyExchangeService;
import com.chatapp.auth.model.User;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/auth/keys")
public class KeyExchangeController {

    private static final Logger log = LoggerFactory.getLogger(KeyExchangeController.class);

    private final KeyExchangeService keyExchangeService;

    public KeyExchangeController(KeyExchangeService keyExchangeService) {
        this.keyExchangeService = keyExchangeService;
    }

    @PostMapping
    public ResponseEntity<?> storePublicKey(@RequestBody PublicKeyDTO dto) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof User user)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        try {
            keyExchangeService.storePublicKey(user.getId(), dto.getPublicKey());
            return ResponseEntity.ok(Map.of("message", "Public key stored."));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            log.error("Failed to store public key for user {}: {}", user.getId(), e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to store key."));
        }
    }

    @GetMapping("/{userId}")
    public ResponseEntity<?> getPublicKey(@PathVariable Long userId) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        return keyExchangeService.getPublicKey(userId)
                .map(key -> ResponseEntity.ok(new PublicKeyDTO(key)))
                .orElse(ResponseEntity.notFound().build());
    }
}