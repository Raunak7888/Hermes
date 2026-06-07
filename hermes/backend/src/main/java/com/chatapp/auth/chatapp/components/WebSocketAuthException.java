package com.chatapp.auth.chatapp.components;

import org.springframework.security.core.AuthenticationException;

public class WebSocketAuthException extends AuthenticationException {
    public WebSocketAuthException(String msg) {
        super(msg);
    }
}