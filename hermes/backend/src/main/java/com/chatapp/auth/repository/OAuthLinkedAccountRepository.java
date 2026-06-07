package com.chatapp.auth.repository;

import com.chatapp.auth.model.OAuthLinkedAccount;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface OAuthLinkedAccountRepository extends JpaRepository<OAuthLinkedAccount, Long> {
    Optional<OAuthLinkedAccount> findByProviderAndProviderUserId(String provider, String providerUserId);
}