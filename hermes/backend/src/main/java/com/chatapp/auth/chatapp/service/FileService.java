package com.chatapp.auth.chatapp.service;

import com.chatapp.auth.chatapp.DTO.FileDTO;
import com.chatapp.auth.model.UploadedFile;
import com.chatapp.auth.repository.FilesRepository;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.UUID;

@Service
public class FileService {

    private final FilesRepository filesRepository;
    private final ImageValidationService imageValidationService;
    private final RedisImageCacheService cacheService;

    public FileService(
            FilesRepository filesRepository,
            ImageValidationService imageValidationService,
            RedisImageCacheService cacheService
    ) {
        this.filesRepository = filesRepository;
        this.imageValidationService = imageValidationService;
        this.cacheService = cacheService;
    }

    public UploadedFile storeFile(MultipartFile file) throws IOException {
        imageValidationService.validate(file);

        String originalFilename = file.getOriginalFilename();
        String extension = "";
        if (originalFilename != null && originalFilename.contains(".")) {
            extension = "." + imageValidationService.getExtension(originalFilename).toLowerCase();
        }

        // UUID-only filename to prevent path traversal and enumeration
        String safeFilename = UUID.randomUUID().toString().replace("-", "") + extension;

        FileDTO fileDTO = new FileDTO(
                safeFilename,
                file.getContentType(),
                Base64.getEncoder().encodeToString(file.getBytes()),
                file.getSize()
        );
        cacheService.put(safeFilename, fileDTO);

        UploadedFile entity = new UploadedFile();
        entity.setName(safeFilename);
        entity.setType(file.getContentType());
        entity.setSize(file.getSize());
        entity.setUrl("/auth/files/show?filename=" + safeFilename);
        entity.setUpload_time(LocalDateTime.now());

        return filesRepository.save(entity);
    }

    public void deleteFile(String filename) {
        if (filename == null || filename.isBlank()) return;
        cacheService.evict(filename);
    }
}
