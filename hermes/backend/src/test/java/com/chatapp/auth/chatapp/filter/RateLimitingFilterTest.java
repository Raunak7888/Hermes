// FILE: hermes/backend/src/test/java/com/chatapp/auth/chatapp/filter/RateLimitingFilterTest.java

package com.chatapp.auth.chatapp.filter;

import com.chatapp.auth.chatapp.service.RedisRateLimiterService;
import jakarta.servlet.FilterChain;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("RateLimitingFilter Tests")
class RateLimitingFilterTest {

    @Mock
    private RedisRateLimiterService rateLimiterService;

    @Mock
    private FilterChain filterChain;

    private RateLimitingFilter filter;

    @BeforeEach
    void setUp() {
        filter = new RateLimitingFilter(rateLimiterService);
    }

    @Test
    @DisplayName("Should pass request through when rate limit allows")
    void shouldPassRequestWhenAllowed() throws Exception {
        when(rateLimiterService.isAllowed(anyString(), anyInt(), anyLong()))
                .thenReturn(true);

        MockHttpServletRequest  request  = new MockHttpServletRequest("POST", "/auth/login");
        MockHttpServletResponse response = new MockHttpServletResponse();

        filter.doFilterInternal(request, response, filterChain);

        verify(filterChain, times(1)).doFilter(request, response);
        assertEquals(200, response.getStatus());
    }

    @Test
    @DisplayName("Should return 429 when rate limit is exceeded")
    void shouldReturn429WhenRateLimitExceeded() throws Exception {
        when(rateLimiterService.isAllowed(anyString(), anyInt(), anyLong()))
                .thenReturn(false);

        MockHttpServletRequest  request  = new MockHttpServletRequest("POST", "/auth/login");
        MockHttpServletResponse response = new MockHttpServletResponse();

        filter.doFilterInternal(request, response, filterChain);

        verify(filterChain, never()).doFilter(any(), any());
        assertEquals(429, response.getStatus());
        assertEquals("application/json", response.getContentType());
    }

    @Test
    @DisplayName("Should use correct limit for /auth/login (5/min)")
    void shouldUseLoginSpecificLimit() throws Exception {
        when(rateLimiterService.isAllowed(anyString(), eq(5), eq(60_000L)))
                .thenReturn(true);

        MockHttpServletRequest  request  = new MockHttpServletRequest("POST", "/auth/login");
        MockHttpServletResponse response = new MockHttpServletResponse();

        filter.doFilterInternal(request, response, filterChain);

        verify(rateLimiterService).isAllowed(anyString(), eq(5), eq(60_000L));
    }

    @Test
    @DisplayName("Should use default limit 120/min for unknown paths")
    void shouldUseDefaultLimitForOtherPaths() throws Exception {
        when(rateLimiterService.isAllowed(anyString(), eq(120), eq(60_000L)))
                .thenReturn(true);

        MockHttpServletRequest  request  = new MockHttpServletRequest("GET", "/auth/api/user");
        MockHttpServletResponse response = new MockHttpServletResponse();

        filter.doFilterInternal(request, response, filterChain);

        verify(rateLimiterService).isAllowed(anyString(), eq(120), eq(60_000L));
    }

    @Test
    @DisplayName("Should extract real IP from X-Forwarded-For header")
    void shouldExtractIpFromForwardedForHeader() throws Exception {
        when(rateLimiterService.isAllowed(anyString(), anyInt(), anyLong()))
                .thenReturn(true);

        MockHttpServletRequest request = new MockHttpServletRequest("POST", "/auth/login");
        request.addHeader("X-Forwarded-For", "203.0.113.42, 10.0.0.1");
        MockHttpServletResponse response = new MockHttpServletResponse();

        filter.doFilterInternal(request, response, filterChain);

        // The rate limit key should contain the real IP (first in chain)
        verify(rateLimiterService).isAllowed(
                argThat(key -> key.contains("203.0.113.42")),
                anyInt(), anyLong()
        );
    }
}