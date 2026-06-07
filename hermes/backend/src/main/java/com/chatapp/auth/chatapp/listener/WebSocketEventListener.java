package com.chatapp.auth.chatapp.listener;

import com.chatapp.auth.Auth.service.JwtService;
import com.chatapp.auth.chatapp.service.ChatappUserService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.event.EventListener;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.GenericMessage;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.messaging.SessionConnectedEvent;
import org.springframework.web.socket.messaging.SessionDisconnectEvent;

import java.util.List;

@Component
public class WebSocketEventListener {

    private static final Logger log = LoggerFactory.getLogger(WebSocketEventListener.class);

    private final SimpMessagingTemplate messagingTemplate;
    private final ChatappUserService chatappUserService;
    private final JwtService jwtService;

    public WebSocketEventListener(
            SimpMessagingTemplate messagingTemplate,
            ChatappUserService chatappUserService,
            JwtService jwtService
    ) {
        this.messagingTemplate = messagingTemplate;
        this.chatappUserService = chatappUserService;
        this.jwtService = jwtService;
    }

    @EventListener
    public void handleConnect(SessionConnectedEvent event) {
        StompHeaderAccessor accessor = StompHeaderAccessor.wrap(event.getMessage());
        String sessionId = accessor.getSessionId();

        Object connectMsg = accessor.getHeader("simpConnectMessage");
        if (!(connectMsg instanceof GenericMessage<?> genericMessage)) return;

        StompHeaderAccessor connectAccessor = StompHeaderAccessor.wrap(genericMessage);
        List<String> tokenList = connectAccessor.getNativeHeader("Authorization");

        if (tokenList == null || tokenList.isEmpty()) {
            log.warn("No Authorization header in CONNECT for session {}", sessionId);
            return;
        }

        String rawToken = tokenList.get(0);
        String token = rawToken.startsWith("Bearer ") ? rawToken.substring(7) : rawToken;

        try {
            String username = jwtService.extractUsername(token);
            if (username == null) return;

            chatappUserService.setUserOnline(sessionId, username);
            // Use boolean string "true"/"false" for consistency with StatusController
            messagingTemplate.convertAndSend("/topic/status", username + ":true");
            log.info("User connected: {} (session {})", username, sessionId);
        } catch (Exception e) {
            log.warn("Failed to process connect event for session {}: {}", sessionId, e.getClass().getSimpleName());
        }
    }

    @EventListener
    public void handleDisconnect(SessionDisconnectEvent event) {
        StompHeaderAccessor accessor = StompHeaderAccessor.wrap(event.getMessage());
        String sessionId = accessor.getSessionId();
        if (sessionId == null) return;

        String username = chatappUserService.getUsername(sessionId);
        if (username != null) {
            chatappUserService.setUserOffline(sessionId);
            // Use boolean string "true"/"false" for consistency
            messagingTemplate.convertAndSend("/topic/status", username + ":false");
            log.info("User disconnected: {} (session {})", username, sessionId);
        }
    }
}