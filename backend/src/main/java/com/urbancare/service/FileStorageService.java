package com.urbancare.service;

import java.io.IOException;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.urbancare.entity.StoredFile;
import com.urbancare.repository.StoredFileRepository;

/**
 * Stores uploaded images in the database so they survive
 * Render restarts/redeploys (Render's disk is temporary).
 */
@Service
public class FileStorageService {

    private final StoredFileRepository storedFileRepository;

    public FileStorageService(StoredFileRepository storedFileRepository) {
        this.storedFileRepository = storedFileRepository;
    }

    // Saves the image and returns a URL path like /api/files/<id>
    public String saveImage(MultipartFile file) throws IOException {

        StoredFile stored = new StoredFile();
        stored.setId(UUID.randomUUID().toString());
        stored.setFileName(file.getOriginalFilename());
        stored.setContentType(file.getContentType());
        stored.setData(file.getBytes());

        storedFileRepository.save(stored);

        return "/api/files/" + stored.getId();
    }
}