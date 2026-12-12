package com.urbancare.controller;

import java.util.concurrent.TimeUnit;

import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.urbancare.repository.StoredFileRepository;

@RestController
@RequestMapping("/api/files")
public class FileController {

    private final StoredFileRepository storedFileRepository;

    public FileController(StoredFileRepository storedFileRepository) {
        this.storedFileRepository = storedFileRepository;
    }

    @GetMapping("/{id}")
    public ResponseEntity<byte[]> getFile(@PathVariable("id") String id) {

        return storedFileRepository.findById(id)
                .map(file -> ResponseEntity.ok()
                        .contentType(MediaType.parseMediaType(
                                file.getContentType() == null
                                        ? "application/octet-stream"
                                        : file.getContentType()))
                        .cacheControl(CacheControl.maxAge(30, TimeUnit.DAYS).cachePublic())
                        .body(file.getData()))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}