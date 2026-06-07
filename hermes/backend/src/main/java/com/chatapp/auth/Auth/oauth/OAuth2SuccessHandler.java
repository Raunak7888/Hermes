package com.chatapp.auth.Auth.oauth;

import com.chatapp.auth.Auth.service.JwtService;
import com.chatapp.auth.model.User;
import com.chatapp.auth.repository.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;

import java.io.IOException;

@Component
public class OAuth2SuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    private static final Logger log = LoggerFactory.getLogger(OAuth2SuccessHandler.class);

    private final JwtService jwtService;
    private final UserRepository userRepository;
    private final HttpCookieOAuth2AuthorizationRequestRepository cookieRepository;

    @Value("${oauth2.frontend-redirect-url:http://localhost:5173/oauth2/callback}")
    private String frontendRedirectUrl;

    public OAuth2SuccessHandler(
            JwtService jwtService, UserRepository userRepository,
            HttpCookieOAuth2AuthorizationRequestRepository cookieRepository
    ) {
        this.jwtService = jwtService;
        this.userRepository = userRepository;
        this.cookieRepository = cookieRepository;
    }

    @Override
    public void onAuthenticationSuccess(
            HttpServletRequest request,
            HttpServletResponse response,
            Authentication authentication
    ) throws IOException {

        if (response.isCommitted()) {
            log.warn("Response already committed");
            return;
        }

        CustomOAuth2User principal =
                (CustomOAuth2User)
                        authentication.getPrincipal();

        User user = userRepository
                .findById(principal.getUserId())
                .orElseThrow();

        String token = jwtService.generateToken(user);

        cookieRepository.removeAuthorizationRequestCookies(
                request,
                response
        );

        String targetUrl =
                UriComponentsBuilder
                        .fromUriString(frontendRedirectUrl)
                        .queryParam("token", token)
                        .build()
                        .toUriString();

        log.info(
                "OAuth2 login successful for {}",
                user.getUsername()
        );

        getRedirectStrategy()
                .sendRedirect(request, response, targetUrl);
    }
}