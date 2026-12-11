
package com.urbancare.controller;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.urbancare.entity.Service;
import com.urbancare.repository.ServiceRepository;

@RestController
@RequestMapping("/api/services")
public class ServiceController {

    private final ServiceRepository serviceRepository;

    public ServiceController(ServiceRepository serviceRepository) {
        this.serviceRepository = serviceRepository;
    }

    // Get all services
    @GetMapping("/all")
    public List<Service> getAllServices() {
        return serviceRepository.findAll();
    }

    // Get service by ID
    @GetMapping("/{id}")
    public ResponseEntity<?> getServiceById(@PathVariable Long id) {

        return serviceRepository.findById(id)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("message", "Service not found.")));
    }

    // Add new service - Admin only
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public Service addService(@RequestBody Service service) {

        service.setId(null);
        return serviceRepository.save(service);
    }

    // Update existing service - Admin only
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateService(
            @PathVariable Long id,
            @RequestBody Service updatedService) {

        return serviceRepository.findById(id)
                .<ResponseEntity<?>>map(existingService -> {

                    existingService.setName(updatedService.getName());
                    existingService.setDescription(updatedService.getDescription());
                    existingService.setPrice(updatedService.getPrice());
                    existingService.setDuration(updatedService.getDuration());
                    existingService.setStatus(updatedService.getStatus());
                    existingService.setFeatures(updatedService.getFeatures());

                    // Image update only when a new image URL is provided
                    if (updatedService.getImage() != null
                            && !updatedService.getImage().isBlank()) {
                        existingService.setImage(updatedService.getImage());
                    }

                    Service savedService =
                            serviceRepository.save(existingService);

                    return ResponseEntity.ok(savedService);
                })
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("message", "Service not found.")));
    }

    // Delete service - Admin only
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteService(@PathVariable Long id) {

        return serviceRepository.findById(id)
                .<ResponseEntity<?>>map(service -> {

                    serviceRepository.delete(service);

                    return ResponseEntity.ok(
                            Map.of("message", "Service deleted successfully.")
                    );
                })
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("message", "Service not found.")));
    }

    // Upload service image - Admin only
    @PostMapping(
        value = "/upload-image",
        consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, String> uploadImage(
            @RequestParam("image") MultipartFile file) throws IOException {

        if (file.isEmpty()) {
            throw new IllegalArgumentException("Please select an image.");
        }

        String contentType = file.getContentType();

        if (contentType == null || !contentType.startsWith("image/")) {
            throw new IllegalArgumentException("Only image files are allowed.");
        }

        String originalName = file.getOriginalFilename();
        String extension = "";

        if (originalName != null && originalName.contains(".")) {
            extension = originalName.substring(
                    originalName.lastIndexOf(".")
            ).toLowerCase();
        }

        if (!List.of(".jpg", ".jpeg", ".png", ".webp", ".gif")
                .contains(extension)) {
            throw new IllegalArgumentException("Unsupported image format.");
        }

        Path uploadPath = Paths.get("uploads/services")
                .toAbsolutePath()
                .normalize();

        Files.createDirectories(uploadPath);

        String fileName = UUID.randomUUID() + extension;

        Path filePath = uploadPath.resolve(fileName);

        Files.copy(file.getInputStream(), filePath);

        return Map.of("imageUrl", "/uploads/services/" + fileName);
    }
}
