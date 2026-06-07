package com.chatapp.auth.Auth.oauth;

import com.chatapp.auth.model.OAuthLinkedAccount;
import com.chatapp.auth.model.User;
import com.chatapp.auth.repository.OAuthLinkedAccountRepository;
import com.chatapp.auth.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.Optional;

@Service
public class CustomOAuth2UserService extends DefaultOAuth2UserService {

    private final UserRepository userRepository;
    private final OAuthLinkedAccountRepository oauthRepository;
    private final PasswordEncoder passwordEncoder;
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    public CustomOAuth2UserService(
            UserRepository userRepository,
            OAuthLinkedAccountRepository oauthRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.oauthRepository = oauthRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public OAuth2User loadUser(OAuth2UserRequest userRequest) throws OAuth2AuthenticationException {
        OAuth2User oAuth2User = super.loadUser(userRequest);

        String provider = userRequest.getClientRegistration().getRegistrationId();
        String providerUserId = oAuth2User.getName(); // Google "sub"
        String email = oAuth2User.getAttribute("email");
        String name = oAuth2User.getAttribute("name");

        if (email == null || email.isBlank()) {
            throw new OAuth2AuthenticationException("Email not provided by OAuth2 provider.");
        }

        Boolean emailVerified = oAuth2User.getAttribute("email_verified");
        if (Boolean.FALSE.equals(emailVerified)) {
            throw new OAuth2AuthenticationException("OAuth2 email not verified.");
        }

        Optional<OAuthLinkedAccount> existingLink =
                oauthRepository.findByProviderAndProviderUserId(provider, providerUserId);

        User user;
        if (existingLink.isPresent()) {
            user = existingLink.get().getUser();
        } else {
            // Link to existing account by email, or create new account
            Optional<User> existingUser = userRepository.findByEmail(email.toLowerCase());
            if (existingUser.isPresent()) {
                user = existingUser.get();
            } else {
                user = createOAuthUser(email, name != null ? name : email.split("@")[0]);
            }
            linkOAuthAccount(user, provider, providerUserId, email);
        }

        return new CustomOAuth2User(oAuth2User, user);
    }

    private User createOAuthUser(String email, String username) {
        // Ensure username is unique
        String baseUsername = username.replaceAll("[^a-zA-Z0-9_]", "_");
        String finalUsername = baseUsername;
        int suffix = 1;
        while (userRepository.findByUsername(finalUsername).isPresent()) {
            finalUsername = baseUsername + suffix++;
        }

        byte[] randomBytes = new byte[32];
        SECURE_RANDOM.nextBytes(randomBytes);
        String randomPassword = Base64.getEncoder().encodeToString(randomBytes);

        User user = new User(finalUsername, email.toLowerCase(), passwordEncoder.encode(randomPassword));
        user.setEnabled(true);
        return userRepository.save(user);
    }

    private void linkOAuthAccount(User user, String provider, String providerUserId, String email) {
        OAuthLinkedAccount link = new OAuthLinkedAccount();
        link.setUser(user);
        link.setProvider(provider);
        link.setProviderUserId(providerUserId);
        link.setProviderEmail(email.toLowerCase());
        link.setLinkedAt(LocalDateTime.now());
        oauthRepository.save(link);
    }
}