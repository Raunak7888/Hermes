package com.chatapp.auth.chatapp.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.Optional;

@Service
public class KeyExchangeService {

    private static final Logger log = LoggerFactory.getLogger(KeyExchangeService.class);
    private static final String KEY_PREFIX = "e2ee:pubkey:";
    private static final Duration KEY_TTL = Duration.ofDays(30);

    private final StringRedisTemplate redisTemplate;

    public KeyExchangeService(StringRedisTemplate redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    public void storePublicKey(Long userId, String publicKeyJwk) {
        if (publicKeyJwk == null || publicKeyJwk.isBlank()) {
            throw new IllegalArgumentException("Public key cannot be empty.");
        }
        if (publicKeyJwk.length() > 4096) {
            throw new IllegalArgumentException("Public key too large.");
        }
        try {
            redisTemplate.opsForValue().set(KEY_PREFIX + userId, publicKeyJwk, KEY_TTL);
        } catch (Exception e) {
            log.error("Failed to store public key for user {}: {}", userId, e.getMessage());
            throw new RuntimeException("Failed to store public key.");
        }
    }

    public Optional<String> getPublicKey(Long userId) {
        try {
            String key = redisTemplate.opsForValue().get(KEY_PREFIX + userId);
            return Optional.ofNullable(key);
        } catch (Exception e) {
            log.warn("Failed to retrieve public key for user {}: {}", userId, e.getMessage());
            return Optional.empty();
        }
    }

    public void deletePublicKey(Long userId) {
        try {
            redisTemplate.delete(KEY_PREFIX + userId);
        } catch (Exception e) {
            log.warn("Failed to delete public key for user {}: {}", userId, e.getMessage());
        }
    }
}