package com.chatapp.auth.chatapp.controller;

import com.chatapp.auth.Auth.service.JwtService;
import com.chatapp.auth.chatapp.components.WebSocketAuthException;
import io.jsonwebtoken.ExpiredJwtException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.lang.NonNull;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

@Component
public class JwtChannelInterceptor implements ChannelInterceptor {

    private static final Logger log = LoggerFactory.getLogger(JwtChannelInterceptor.class);

    private final JwtService jwtService;
    private final UserDetailsService userDetailsService;

    public JwtChannelInterceptor(JwtService jwtService, UserDetailsService userDetailsService) {
        this.jwtService = jwtService;
        this.userDetailsService = userDetailsService;
    }

    @Override
    public Message<?> preSend(@NonNull Message<?> message, @NonNull MessageChannel channel) {
        StompHeaderAccessor accessor = StompHeaderAccessor.wrap(message);

        if (!StompCommand.CONNECT.equals(accessor.getCommand())) {
            return message;
        }

        String authorizationHeader = accessor.getFirstNativeHeader("Authorization");

        if (!StringUtils.hasText(authorizationHeader) || !authorizationHeader.startsWith("Bearer ")) {
            log.warn("WebSocket CONNECT rejected: missing Authorization header");
            throw new WebSocketAuthException("Missing Authorization header");
        }

        try {
            String token = authorizationHeader.substring(7);
            String username = jwtService.extractUsername(token);

            if (username == null) {
                throw new WebSocketAuthException("Invalid JWT: no subject");
            }

            UserDetails userDetails = userDetailsService.loadUserByUsername(username);

            if (!jwtService.isTokenValid(token, userDetails)) {
                throw new WebSocketAuthException("JWT expired or invalid");
            }

            UsernamePasswordAuthenticationToken authToken =
                    new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());
            accessor.setUser(authToken);

            log.debug("WebSocket authenticated for user: {}", username);
        } catch (ExpiredJwtException e) {
            log.warn("WebSocket CONNECT rejected: JWT token is expired");
            throw new WebSocketAuthException("JWT token is expired");
        } catch (WebSocketAuthException e) {
            throw e;
        } catch (Exception e) {
            log.error("WebSocket CONNECT unexpected error", e);
            throw new WebSocketAuthException("WebSocket authentication failed");
        }

        return message;
    }
}