package com.chatapp.auth.chatapp.service;

import com.chatapp.auth.chatapp.DTO.FileDTO;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.util.Optional;
import java.util.Set;

@Service
public class RedisImageCacheService {

    private static final Logger log = LoggerFactory.getLogger(RedisImageCacheService.class);
    private static final String CACHE_PREFIX = "img:";
    private static final String LRU_ZSET_KEY = "img:lru";
    private static final int MAX_CACHED_IMAGES = 25;

    private final StringRedisTemplate redisTemplate;
    private final ObjectMapper objectMapper;
    private final boolean redisAvailable;

    @Autowired(required = false)
    public RedisImageCacheService(StringRedisTemplate redisTemplate) {
        this.redisTemplate = redisTemplate;
        this.objectMapper = new ObjectMapper();
        this.redisAvailable = redisTemplate != null;
    }

    public RedisImageCacheService() {
        this.redisTemplate = null;
        this.objectMapper = new ObjectMapper();
        this.redisAvailable = false;
    }

    public Optional<FileDTO> get(String filename) {
        if (!redisAvailable) return Optional.empty();
        try {
            String key = CACHE_PREFIX + filename;
            String data = redisTemplate.opsForValue().get(key);
            if (data == null) return Optional.empty();
            touch(filename);
            return Optional.of(objectMapper.readValue(data, FileDTO.class));
        } catch (Exception e) {
            log.debug("Redis cache miss for {}: {}", filename, e.getMessage());
            return Optional.empty();
        }
    }

    public void put(String filename, FileDTO fileDTO) {
        if (!redisAvailable) {
            throw new IllegalStateException("Redis is required for image storage.");
        }
        try {
            String key = CACHE_PREFIX + filename;
            redisTemplate.opsForValue().set(key, objectMapper.writeValueAsString(fileDTO));
            touch(filename);
            evictToCapacity();
        } catch (Exception e) {
            log.warn("Redis image write failed for {}: {}", filename, e.getMessage());
            throw new IllegalStateException("Failed to store image in Redis.", e);
        }
    }

    public void evict(String filename) {
        if (!redisAvailable) return;
        try {
            redisTemplate.delete(CACHE_PREFIX + filename);
            redisTemplate.opsForZSet().remove(LRU_ZSET_KEY, filename);
        } catch (Exception e) {
            log.debug("Redis eviction failed for {}: {}", filename, e.getMessage());
        }
    }

    private void touch(String filename) {
        redisTemplate.opsForZSet().add(LRU_ZSET_KEY, filename, System.currentTimeMillis());
    }

    private void evictToCapacity() {
        Long size = redisTemplate.opsForZSet().size(LRU_ZSET_KEY);
        if (size == null || size <= MAX_CACHED_IMAGES) return;

        long countToRemove = size - MAX_CACHED_IMAGES;
        Set<String> oldest = redisTemplate.opsForZSet().range(LRU_ZSET_KEY, 0, countToRemove - 1);
        if (oldest == null || oldest.isEmpty()) return;

        for (String name : oldest) {
            redisTemplate.delete(CACHE_PREFIX + name);
            redisTemplate.opsForZSet().remove(LRU_ZSET_KEY, name);
        }
    }
}
