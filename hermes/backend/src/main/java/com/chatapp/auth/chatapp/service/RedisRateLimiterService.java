package com.chatapp.auth.chatapp.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import org.springframework.data.redis.core.script.RedisScript;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

/**
 * Redis-backed sliding-window rate limiter.
 *
 * How it works:
 *   Each request gets a unique member stored in a Redis Sorted Set keyed by
 *   "rate:{ip}:{path}". The member's score is the current timestamp in ms.
 *   The Lua script atomically:
 *     1. Removes entries older than the window
 *     2. Counts remaining entries
 *     3. If count < limit: adds the new entry and returns 1 (allowed)
 *     4. If count >= limit: returns 0 (denied)
 *
 * Why Lua script:
 *   Redis executes Lua scripts as a single atomic unit.
 *   Without Lua, you'd need WATCH/MULTI/EXEC which has retry complexity.
 *   The Lua approach is simpler and race-condition-free.
 *
 * Why fail-open on Redis error:
 *   If Redis is unavailable, the rate limiter logs a warning and allows
 *   the request. This is intentional: a Redis outage should not bring
 *   down your entire application.
 */
@Service
public class RedisRateLimiterService {

    private static final Logger log = LoggerFactory.getLogger(RedisRateLimiterService.class);

    private final StringRedisTemplate redisTemplate;
    private final RedisScript<Long> slidingWindowScript;

    /**
     * Lua script for atomic sliding window rate limiting.
     *
     * KEYS[1]  = Redis key (e.g. "rate:192.168.1.1:/auth_login")
     * ARGV[1]  = current timestamp in milliseconds
     * ARGV[2]  = window size in milliseconds
     * ARGV[3]  = maximum requests allowed in the window
     * ARGV[4]  = unique member string (UUID) for this request
     *
     * Returns: 1 = request allowed, 0 = request denied
     */
    private static final String SLIDING_WINDOW_LUA = """
            local key          = KEYS[1]
            local now          = tonumber(ARGV[1])
            local window_ms    = tonumber(ARGV[2])
            local max_requests = tonumber(ARGV[3])
            local member       = ARGV[4]
            
            -- Remove all entries that fall outside the current time window
            redis.call('ZREMRANGEBYSCORE', key, 0, now - window_ms)
            
            -- Count how many requests are in the current window
            local current_count = redis.call('ZCARD', key)
            
            if current_count < max_requests then
                -- Add this request with the current timestamp as score
                redis.call('ZADD', key, now, member)
                -- Set key expiry to the window duration so Redis cleans up automatically
                redis.call('PEXPIRE', key, window_ms)
                return 1
            else
                -- Limit exceeded: do not add, return denied
                return 0
            end
            """;

    public RedisRateLimiterService(StringRedisTemplate redisTemplate) {
        this.redisTemplate = redisTemplate;
        this.slidingWindowScript = new DefaultRedisScript<>(SLIDING_WINDOW_LUA, Long.class);
    }

    /**
     * Check whether the given key is within its rate limit.
     *
     * @param redisKey    unique key per IP + path (e.g. "rate:192.0.2.1:/auth_login")
     * @param maxRequests maximum number of requests allowed in the time window
     * @param windowMs    the time window in milliseconds
     * @return true if the request is allowed, false if the limit is exceeded
     */
    public boolean isAllowed(String redisKey, int maxRequests, long windowMs) {
        try {
            long now     = System.currentTimeMillis();
            String member = UUID.randomUUID().toString(); // unique per request

            Long result = redisTemplate.execute(
                    slidingWindowScript,
                    List.of(redisKey),          // KEYS
                    String.valueOf(now),         // ARGV[1] current time ms
                    String.valueOf(windowMs),    // ARGV[2] window size ms
                    String.valueOf(maxRequests), // ARGV[3] max requests
                    member                       // ARGV[4] unique member
            );

            return result != null && result == 1L;

        } catch (Exception e) {
            // Fail-open: Redis unavailable should not block all requests.
            // Log the warning so operators know Redis has a problem.
            log.warn("Rate limiter Redis error (fail-open): {}", e.getMessage());
            return true;
        }
    }
}