package com.chatapp.auth.chatapp.DTO;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class PublicKeyDTO {
    private String publicKey; // Base64-encoded JWK public key
}