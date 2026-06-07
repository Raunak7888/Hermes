// FILE: hermes/backend/src/main/java/com/chatapp/auth/chatapp/filter/RateLimitingFilter.java

package com.chatapp.auth.chatapp.filter;

import com.chatapp.auth.chatapp.service.RedisRateLimiterService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Map;

/**
 * HTTP rate-limiting filter backed by Redis.
 *
 * This filter runs before Spring Security and before JWT validation.
 * It checks the rate limit for each incoming request per (IP, path) pair
 * using a Redis sliding window counter.
 *
 * Key changes from the old in-memory version:
 *   - No ConcurrentHashMap: state lives in Redis
 *   - Survives application restarts (counters persist in Redis TTL)
 *   - Horizontally scalable: all backend pods share the same Redis counters
 *   - No cleanup thread needed: Redis key TTL handles expiry automatically
 *
 * Rate limits (unchanged from original):
 *   /auth/login   -> 5 requests per minute
 *   /auth/signup  -> 3 requests per minute
 *   /auth/forget  -> 5 requests per minute
 *   /auth/reset   -> 5 requests per minute
 *   /auth/resend  -> 3 requests per minute
 *   /auth/verify  -> 10 requests per minute
 *   all others    -> 120 requests per minute
 */
@Component
@Order(1)
public class RateLimitingFilter extends OncePerRequestFilter {

    private static final Logger log = LoggerFactory.getLogger(RateLimitingFilter.class);

    // int[] = { maxRequests, windowMilliseconds }
    private static final Map<String, int[]> ENDPOINT_LIMITS = Map.of(
            "/auth/login",   new int[]{5,   60_000},
            "/auth/signup",  new int[]{3,   60_000},
            "/auth/forget",  new int[]{5,   60_000},
            "/auth/reset",   new int[]{5,   60_000},
            "/auth/resend",  new int[]{3,   60_000},
            "/auth/verify",  new int[]{10,  60_000}
    );

    private static final int  DEFAULT_MAX_REQUESTS = 120;
    private static final long DEFAULT_WINDOW_MS    = 60_000L;

    private final RedisRateLimiterService rateLimiterService;

    public RateLimitingFilter(RedisRateLimiterService rateLimiterService) {
        this.rateLimiterService = rateLimiterService;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest  request,
            HttpServletResponse response,
            FilterChain         filterChain
    ) throws ServletException, IOException {

        String path = request.getRequestURI();
        String ip   = resolveClientIp(request);

        int[]  limit      = ENDPOINT_LIMITS.getOrDefault(path, new int[]{DEFAULT_MAX_REQUESTS, (int) DEFAULT_WINDOW_MS});
        int    maxReqs    = limit[0];
        long   windowMs   = limit[1];

        // Build a safe Redis key: colons are fine in Redis keys.
        // Replace "/" with "_" to avoid confusion with Redis key namespacing.
        String redisKey = "rate:" + ip + ":" + path.replace("/", "_");

        boolean allowed = rateLimiterService.isAllowed(redisKey, maxReqs, windowMs);

        if (!allowed) {
            log.warn("Rate limit exceeded: ip={} path={}", ip, path);
            response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            response.getWriter().write("{\"error\":\"Too many requests. Please slow down.\"}");
            return;
        }

        filterChain.doFilter(request, response);
    }

    /**
     * Resolves the real client IP from common proxy headers.
     * X-Forwarded-For is used when the app is behind a reverse proxy (nginx/ingress).
     * The first IP in the X-Forwarded-For chain is the original client.
     */
    private String resolveClientIp(HttpServletRequest request) {
        String xff = request.getHeader("X-Forwarded-For");
        if (xff != null && !xff.isBlank()) {
            return xff.split(",")[0].trim();
        }
        String xri = request.getHeader("X-Real-IP");
        if (xri != null && !xri.isBlank()) {
            return xri.trim();
        }
        return request.getRemoteAddr();
    }
}