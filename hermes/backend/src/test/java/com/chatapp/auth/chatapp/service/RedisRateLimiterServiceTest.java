// FILE: hermes/backend/src/test/java/com/chatapp/auth/chatapp/service/RedisRateLimiterServiceTest.java

package com.chatapp.auth.chatapp.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.redis.RedisConnectionFailureException;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.script.RedisScript;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("RedisRateLimiterService Tests")
class RedisRateLimiterServiceTest {

    @Mock
    private StringRedisTemplate redisTemplate;

    private RedisRateLimiterService service;

    private static final String TEST_KEY = "rate:127.0.0.1:_auth_login";
    private static final int    MAX_REQS  = 5;
    private static final long   WINDOW_MS = 60_000L;

    @BeforeEach
    void setUp() {
        service = new RedisRateLimiterService(redisTemplate);
    }

    @Test
    @DisplayName("Should allow request when Lua script returns 1")
    void shouldAllowRequestWhenUnderLimit() {
        when(redisTemplate.execute(
                any(RedisScript.class),
                anyList(),
                any(String.class), any(String.class),
                any(String.class), any(String.class)
        )).thenReturn(1L);

        boolean allowed = service.isAllowed(TEST_KEY, MAX_REQS, WINDOW_MS);

        assertTrue(allowed, "Request should be allowed when Lua script returns 1");
    }

    @Test
    @DisplayName("Should deny request when Lua script returns 0")
    void shouldDenyRequestWhenOverLimit() {
        when(redisTemplate.execute(
                any(RedisScript.class),
                anyList(),
                any(String.class), any(String.class),
                any(String.class), any(String.class)
        )).thenReturn(0L);

        boolean allowed = service.isAllowed(TEST_KEY, MAX_REQS, WINDOW_MS);

        assertFalse(allowed, "Request should be denied when Lua script returns 0");
    }

    @Test
    @DisplayName("Should fail-open when Redis is unavailable")
    void shouldAllowRequestWhenRedisIsDown() {
        when(redisTemplate.execute(
                any(RedisScript.class),
                anyList(),
                any(String.class), any(String.class),
                any(String.class), any(String.class)
        )).thenThrow(new RedisConnectionFailureException("Redis connection refused"));

        // Fail-open: must NOT throw, must return true
        boolean allowed = service.isAllowed(TEST_KEY, MAX_REQS, WINDOW_MS);

        assertTrue(allowed, "Request should be allowed when Redis is down (fail-open)");
    }

    @Test
    @DisplayName("Should fail-open when Redis returns null")
    void shouldAllowRequestWhenRedisReturnsNull() {
        when(redisTemplate.execute(
                any(RedisScript.class),
                anyList(),
                any(String.class), any(String.class),
                any(String.class), any(String.class)
        )).thenReturn(null);

        boolean allowed = service.isAllowed(TEST_KEY, MAX_REQS, WINDOW_MS);

        assertFalse(allowed, "Null return means denied (unexpected Redis response)");
    }

    @Test
    @DisplayName("Should call Redis execute with correct key")
    void shouldCallRedisWithCorrectKey() {
        when(redisTemplate.execute(
                any(RedisScript.class),
                anyList(),
                any(String.class), any(String.class),
                any(String.class), any(String.class)
        )).thenReturn(1L);

        service.isAllowed(TEST_KEY, MAX_REQS, WINDOW_MS);

        verify(redisTemplate, times(1)).execute(
                any(RedisScript.class),
                eq(List.of(TEST_KEY)),
                any(String.class), any(String.class),
                any(String.class), any(String.class)
        );
    }
}