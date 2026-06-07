package com.chatapp.auth.chatapp.controller;

import com.chatapp.auth.chatapp.DTO.GroupMessageResponseDTO;
import com.chatapp.auth.chatapp.DTO.MessageDTO;
import com.chatapp.auth.chatapp.service.MessageService;
import com.chatapp.auth.model.Group;
import com.chatapp.auth.model.Message;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/auth/messages")
public class MessageController {

    private static final Logger logger = LoggerFactory.getLogger(MessageController.class);

    private final MessageService messageService;

    public MessageController(MessageService messageService) {
        this.messageService = messageService;
    }

    @GetMapping("/user")
    public ResponseEntity<?> getMessages(
            @RequestParam Long senderId,
            @RequestParam Long receiverId,
            @RequestParam(defaultValue = "false") boolean isGroup,
            @RequestParam(defaultValue = "1") int days
    ) {
        if (days < 1 || days > 30) days = 1;

        try {
            LocalDateTime end = LocalDateTime.now();
            LocalDateTime start = end.minusDays(days);

            if (isGroup) {
                List<Group> groupMessages = messageService.getGroupsMessages(receiverId, start, end);
                List<GroupMessageResponseDTO> response = groupMessages.stream()
                        .map(GroupMessageResponseDTO::new)
                        .toList();
                return ResponseEntity.ok(response);
            } else {
                List<Message> messages = messageService.getMessagesBetweenUsers(senderId, receiverId, start, end);
                List<MessageDTO> response = messages.stream().map(MessageDTO::new).toList();
                return ResponseEntity.ok(response);
            }
        } catch (Exception e) {
            logger.error("Failed to fetch messages for senderId={}, receiverId={}, isGroup={}, days={}",
                    senderId, receiverId, isGroup, days, e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error fetching messages.");
        }
    }
}