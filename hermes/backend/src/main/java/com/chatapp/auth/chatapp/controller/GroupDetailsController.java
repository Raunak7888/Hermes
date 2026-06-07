package com.chatapp.auth.chatapp.controller;

import com.chatapp.auth.chatapp.DTO.*;
import com.chatapp.auth.chatapp.service.GroupDetailsService;
import com.chatapp.auth.model.Group;
import com.chatapp.auth.model.User;
import com.chatapp.auth.repository.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class GroupDetailsController {

    private static final Logger logger = LoggerFactory.getLogger(GroupDetailsController.class);

    private final SimpMessagingTemplate messagingTemplate;
    private final GroupDetailsService groupDetailsService;
    private final UserRepository userRepository;

    public GroupDetailsController(
            SimpMessagingTemplate messagingTemplate,
            GroupDetailsService groupDetailsService,
            UserRepository userRepository
    ) {
        this.messagingTemplate = messagingTemplate;
        this.groupDetailsService = groupDetailsService;
        this.userRepository = userRepository;
    }

    @PostMapping("/auth/create")
    public ResponseEntity<?> createGroup(@RequestBody CreateGroupDTO request) {
        if (request.getGroupName() == null || request.getGroupName().isBlank()) {
            return ResponseEntity.badRequest().body("Group name is required.");
        }
        if (request.getCreatedBy() == null) {
            return ResponseEntity.badRequest().body("Creator ID is required.");
        }
        try {
            GroupResponseDTO dto = groupDetailsService.createGroup(
                    request.getGroupName().trim(),
                    request.getCreatedBy(),
                    request.getMemberIds()
            );

            // Notify all non-creator members via WebSocket so they auto-subscribe
            dto.getMembers().forEach(member -> {
                if (!member.getId().equals(request.getCreatedBy())) {
                    messagingTemplate.convertAndSend(
                            "/topic/user/" + member.getId() + "/queue/groups", dto);
                }
            });

            return ResponseEntity.ok(dto);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // GET /auth/groups/my — all groups the authenticated user belongs to
    @GetMapping("/auth/groups/my")
    public ResponseEntity<List<GroupResponseDTO>> getMyGroups() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        String username = auth.getName();
        User user = userRepository.findByUsername(username).orElse(null);
        if (user == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();

        List<GroupResponseDTO> groups = groupDetailsService.getGroupsForUser(user.getId());
        return ResponseEntity.ok(groups);
    }

    // GET /auth/groups/{groupId} — full details for a single group (members, admin, creation date)
    @GetMapping("/auth/groups/{groupId}")
    public ResponseEntity<?> getGroupById(@PathVariable Long groupId) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        String username = auth.getName();
        User user = userRepository.findByUsername(username).orElse(null);
        if (user == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();

        try {
            GroupResponseDTO dto = groupDetailsService.getGroupById(groupId, user.getId());
            return ResponseEntity.ok(dto);
        } catch (EntityNotFoundException e) {
            return ResponseEntity.notFound().build();
        } catch (SecurityException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied.");
        } catch (Exception e) {
            logger.error("Error fetching group {} for user {}: {}", groupId, user.getId(), e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @MessageMapping("/group/message")
    public void sendMessage(GroupDTO groupDTO) {
        logger.info("Group message from sender {} to group {}", groupDTO.getSenderId(), groupDTO.getGroupId());
        try {
            User sender = userRepository.findById(groupDTO.getSenderId())
                    .orElseThrow(() -> new EntityNotFoundException("User not found: " + groupDTO.getSenderId()));

            String senderName = sender.getUsername();
            Group saved = groupDetailsService.saveMessage(groupDTO, senderName);

            GroupMessageResponseDTO response = new GroupMessageResponseDTO(saved);
            response.setTempId(groupDTO.getTempId());
            response.setGroupId(groupDTO.getGroupId());

            // Broadcast to all group subscribers
            messagingTemplate.convertAndSend("/topic/group/" + groupDTO.getGroupId(), response);

            // ACK to sender's personal ack topic
            String senderAckDest = "/topic/user/" + groupDTO.getSenderId() + "/queue/ack";
            messagingTemplate.convertAndSend(senderAckDest,
                    new MessageAcknowledgmentDTO(groupDTO.getTempId(), "sent"));

        } catch (Exception e) {
            logger.error("Error sending group message from sender {}: {}", groupDTO.getSenderId(), e.getClass().getSimpleName(), e);
            String senderAckDest = "/topic/user/" + groupDTO.getSenderId() + "/queue/ack";
            messagingTemplate.convertAndSend(senderAckDest,
                    new MessageAcknowledgmentDTO(groupDTO.getTempId(), "failed"));
        }
    }
}