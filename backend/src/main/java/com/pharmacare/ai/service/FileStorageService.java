package com.pharmacare.ai.service;

import com.pharmacare.ai.exception.BadRequestException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

@Service
public class FileStorageService {

    private final Path rootLocation = Paths.get("uploads");
    private final Path medicineLocation;
    private final Path prescriptionLocation;

    private static final List<String> ALLOWED_IMAGE_TYPES =
            Arrays.asList("image/jpeg", "image/jpg", "image/png", "image/webp");

    private static final List<String> ALLOWED_PRESCRIPTION_TYPES =
            Arrays.asList("image/jpeg", "image/jpg", "image/png", "application/pdf");

    private static final long MAX_FILE_SIZE_5MB = 5 * 1024 * 1024;
    private static final long MAX_FILE_SIZE_10MB = 10 * 1024 * 1024;

    public FileStorageService(@Value("${app.upload.dir:uploads/medicines}") String uploadDir) {
        this.medicineLocation = Paths.get(uploadDir).toAbsolutePath().normalize();
        this.prescriptionLocation = this.rootLocation.resolve("prescriptions").toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.medicineLocation);
            Files.createDirectories(this.prescriptionLocation);
        } catch (IOException e) {
            throw new RuntimeException("Could not initialize storage directories", e);
        }
    }

    /**
     * Store general medicine images.
     */
    public String storeFile(MultipartFile file) {
        if (file.isEmpty()) {
            throw new BadRequestException("Failed to store empty file.");
        }

        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_IMAGE_TYPES.contains(contentType.toLowerCase())) {
            throw new BadRequestException("Invalid file type. Only JPG, PNG, and WEBP are allowed.");
        }

        if (file.getSize() > MAX_FILE_SIZE_5MB) {
            throw new BadRequestException("File size exceeds the 5MB limit.");
        }

        String originalFilename = file.getOriginalFilename();
        if (originalFilename == null || originalFilename.isBlank()) {
            throw new BadRequestException("Invalid file name.");
        }

        String extension = originalFilename.substring(originalFilename.lastIndexOf('.'));
        String uniqueFileName = UUID.randomUUID().toString() + extension;

        try {
            Path targetLocation = this.medicineLocation.resolve(uniqueFileName);
            Files.copy(file.getInputStream(), targetLocation, StandardCopyOption.REPLACE_EXISTING);
            return "/uploads/medicines/" + uniqueFileName;
        } catch (IOException ex) {
            throw new RuntimeException("Failed to store file " + uniqueFileName, ex);
        }
    }

    /**
     * Store prescription documents.
     */
    public String storePrescription(MultipartFile file) {
        if (file.isEmpty()) {
            throw new BadRequestException("Failed to store empty file.");
        }

        if (file.getSize() > MAX_FILE_SIZE_10MB) {
            throw new BadRequestException("File size exceeds 10 MB limit.");
        }

        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_PRESCRIPTION_TYPES.contains(contentType.toLowerCase())) {
            throw new BadRequestException("Invalid file type. Only PDF, JPG, JPEG, and PNG are allowed.");
        }

        String originalFilename = StringUtils.cleanPath(file.getOriginalFilename());
        String extension = originalFilename.substring(originalFilename.lastIndexOf("."));
        String newFilename = UUID.randomUUID().toString() + extension;

        try {
            Path destinationFile = this.prescriptionLocation.resolve(Paths.get(newFilename)).normalize().toAbsolutePath();
            if (!destinationFile.getParent().equals(this.prescriptionLocation)) {
                throw new BadRequestException("Cannot store file outside current directory.");
            }
            Files.copy(file.getInputStream(), destinationFile, StandardCopyOption.REPLACE_EXISTING);
            return "/uploads/prescriptions/" + newFilename;
        } catch (IOException e) {
            throw new RuntimeException("Failed to store prescription file.", e);
        }
    }

    /**
     * Delete files.
     */
    public void deleteFile(String fileUrl) {
        if (fileUrl == null || fileUrl.isBlank()) return;
        try {
            String fileName = fileUrl.substring(fileUrl.lastIndexOf('/') + 1);
            Path filePath = this.medicineLocation.resolve(fileName).normalize();
            Files.deleteIfExists(filePath);
        } catch (IOException e) {
            System.err.println("Warning: Could not delete file: " + fileUrl);
        }
    }
}
