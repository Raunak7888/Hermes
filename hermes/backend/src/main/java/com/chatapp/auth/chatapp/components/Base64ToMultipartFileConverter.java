package com.chatapp.auth.chatapp.components;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.Base64;

@Service
public class Base64ToMultipartFileConverter {

    public MultipartFile base64toMultipartFile(String base64File, String filename, String contentType) {
        if (base64File == null || base64File.isBlank()) {
            throw new IllegalArgumentException("Base64 file content is empty.");
        }
        // Strip data URL prefix if present (e.g. "data:image/png;base64,...")
        String cleanBase64 = base64File.contains(",") ? base64File.split(",", 2)[1] : base64File;
        byte[] fileBytes = Base64.getDecoder().decode(cleanBase64);
        String safeName = filename != null ? filename : "upload";
        return new CustomMultipartFile(safeName, safeName, contentType, fileBytes);
    }
}