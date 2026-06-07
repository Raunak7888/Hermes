package com.chatapp.auth.chatapp.service;

import com.chatapp.auth.model.User;
import com.chatapp.auth.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class ChatappUserService {

    private static final Logger log = LoggerFactory.getLogger(ChatappUserService.class);

    private final UserRepository userRepository;
    private final Map<String, String> sessionUsernameMap = new ConcurrentHashMap<>();

    public ChatappUserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Transactional
    public void setUserOnline(String sessionId, String username) {
        sessionUsernameMap.put(sessionId, username);
        userRepository.findByUsername(username).ifPresent(user -> {
            user.setOnline(true);
            userRepository.save(user);
        });
    }

    @Transactional
    public void setUserOffline(String sessionId) {
        String username = sessionUsernameMap.remove(sessionId);
        if (username == null) return;
        userRepository.findByUsername(username).ifPresent(user -> {
            user.setOnline(false);
            userRepository.save(user);
        });
    }

    public String getUsername(String sessionId) {
        return sessionUsernameMap.get(sessionId);
    }

    public boolean isUserOnline(String username) {
        return userRepository.findByUsername(username)
                .map(User::isOnline)
                .orElse(false);
    }
}