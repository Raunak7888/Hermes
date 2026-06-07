package com.chatapp.auth.chatapp.service;

import com.chatapp.auth.repository.UserRepository;
import org.springframework.stereotype.Service;

@Service
public class CurrentUserService {

    private final UserRepository userRepository;

    public CurrentUserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public Long getCurrentUserIdWithUsername(String username) {
        return userRepository.findByUsername(username)
                .map(u -> u.getId())
                .orElse(0L);
    }
}