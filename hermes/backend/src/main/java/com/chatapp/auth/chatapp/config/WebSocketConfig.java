package com.chatapp.auth.chatapp.config;

import com.chatapp.auth.chatapp.controller.JwtChannelInterceptor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.lang.NonNull;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketTransportRegistration;
import org.springframework.web.socket.server.standard.ServletServerContainerFactoryBean;

import java.util.Arrays;

@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    private static final int WEBSOCKET_MESSAGE_LIMIT_BYTES = 2 * 1024 * 1024;

    private final JwtChannelInterceptor jwtChannelInterceptor;
    private final CustomWebSocketErrorHandler customWebSocketErrorHandler;

    @Value("${ALLOWED_ORIGINS:http://localhost:5173}")
    private String allowedOriginsConfig;

    public WebSocketConfig(
            JwtChannelInterceptor jwtChannelInterceptor,
            CustomWebSocketErrorHandler customWebSocketErrorHandler) {
        this.jwtChannelInterceptor = jwtChannelInterceptor;
        this.customWebSocketErrorHandler = customWebSocketErrorHandler;
    }

    @Bean
    @Profile("!test")
    public ServletServerContainerFactoryBean createWebSocketContainer() {
        ServletServerContainerFactoryBean container =
                new ServletServerContainerFactoryBean();

        container.setMaxTextMessageBufferSize(WEBSOCKET_MESSAGE_LIMIT_BYTES);
        container.setMaxBinaryMessageBufferSize(WEBSOCKET_MESSAGE_LIMIT_BYTES);
        container.setMaxSessionIdleTimeout(60_000L);

        return container;
    }

    @Override
    public void configureMessageBroker(MessageBrokerRegistry config) {
        config.enableSimpleBroker("/topic");
        config.setApplicationDestinationPrefixes("/app");
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        String[] origins = Arrays.stream(allowedOriginsConfig.split(","))
                .map(String::trim)
                .toArray(String[]::new);

        registry.addEndpoint("/chat")
                .setAllowedOrigins(origins)
                .withSockJS()
                .setSessionCookieNeeded(false);

        registry.setErrorHandler(customWebSocketErrorHandler);
    }

    @Override
    public void configureClientInboundChannel(ChannelRegistration registration) {
        registration.interceptors(jwtChannelInterceptor);
    }

    @Override
    public void configureWebSocketTransport(
            @NonNull WebSocketTransportRegistration registry) {

        registry.setMessageSizeLimit(WEBSOCKET_MESSAGE_LIMIT_BYTES);
        registry.setSendBufferSizeLimit(WEBSOCKET_MESSAGE_LIMIT_BYTES);
        registry.setSendTimeLimit(20 * 1000);
    }
}