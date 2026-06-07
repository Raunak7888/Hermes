package com.chatapp.auth.Auth.dto;

import java.util.Set;

public record AuthenticatedUserDto(
        Long id,
        String username,
        String email,
        boolean enabled,
        boolean online,
        Set<String> roles
) {
}
