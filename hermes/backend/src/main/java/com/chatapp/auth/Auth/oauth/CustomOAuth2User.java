package com.chatapp.auth.Auth.oauth;

import com.chatapp.auth.model.User;
import lombok.Getter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.oauth2.core.user.OAuth2User;

import java.util.Collection;
import java.util.Map;

public class CustomOAuth2User implements OAuth2User {

    private final OAuth2User delegate;

    @Getter
    private final Long userId;

    @Getter
    private final String email;

    private final Collection<? extends GrantedAuthority> authorities;

    public CustomOAuth2User(OAuth2User delegate, User user) {

        this.delegate = delegate;

        this.userId = user.getId();
        this.email = user.getEmail();

        // force load once while session exists
        this.authorities = user.getAuthorities()
                .stream()
                .toList();
    }

    @Override
    public Map<String, Object> getAttributes() {
        return delegate.getAttributes();
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return authorities;
    }

    @Override
    public String getName() {
        return delegate.getName();
    }

}