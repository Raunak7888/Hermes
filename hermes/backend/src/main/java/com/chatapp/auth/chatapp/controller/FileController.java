package com.chatapp.auth.chatapp.controller;

import com.chatapp.auth.chatapp.DTO.FileDTO;
import com.chatapp.auth.chatapp.service.RedisImageCacheService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;
import java.util.regex.Pattern;

@RestController
@RequestMapping("/auth")
public class FileController {

    private static final Logger log = LoggerFactory.getLogger(FileController.class);
    private static final Pattern SAFE_FILENAME = Pattern.compile("^[a-f0-9]{32}\\.[a-z]{3,4}$");

    private final RedisImageCacheService cacheService;

    public FileController(RedisImageCacheService cacheService) {
        this.cacheService = cacheService;
    }

    @GetMapping("/files/show")
    public ResponseEntity<FileDTO> showFile(@RequestParam("filename") String filename) {
        // Must be authenticated
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        // Validate filename format to prevent path traversal and enumeration
        if (filename == null || !SAFE_FILENAME.matcher(filename).matches()) {
            log.warn("Invalid filename requested: {}", filename);
            return ResponseEntity.badRequest().build();
        }

        Optional<FileDTO> cached = cacheService.get(filename);
        if (cached.isPresent()) {
            return ResponseEntity.ok(cached.get());
        }

        return ResponseEntity.notFound().build();
    }
}
