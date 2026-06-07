package com.chatapp.auth.chatapp.controller;

import com.chatapp.auth.chatapp.DTO.StatusDTO;
import com.chatapp.auth.model.User;
import com.chatapp.auth.repository.UserRepository;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.util.Optional;

@Controller
public class StatusController {

    private final SimpMessagingTemplate messagingTemplate;
    private final UserRepository userRepository;

    public StatusController(SimpMessagingTemplate messagingTemplate, UserRepository userRepository) {
        this.messagingTemplate = messagingTemplate;
        this.userRepository = userRepository;
    }

    @MessageMapping("/status/update")
    public void notifyStatusChange(StatusDTO status) {
        if (status.getUserId() == null) return;
        Optional<User> user = userRepository.findById(status.getUserId());
        user.ifPresent(u -> messagingTemplate.convertAndSend(
                "/topic/status", u.getUsername() + ":" + u.isOnline()
        ));
    }
}