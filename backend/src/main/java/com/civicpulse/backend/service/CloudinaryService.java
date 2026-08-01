package com.civicpulse.backend.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

@Service
public class CloudinaryService {

    @Autowired
    private Cloudinary cloudinary;

    public String uploadImage(MultipartFile file) throws IOException {
        if (file.isEmpty()) {
            throw new RuntimeException("File is empty");
        }

        Map<String, Object> uploadResult = cloudinary.uploader().upload(
                file.getBytes(),
                ObjectUtils.asMap(
                        "folder", "civicpulse/issues",
                        "resource_type", "auto"
                )
        );

        return (String) uploadResult.get("secure_url");
    }

    public void deleteImage(String publicUrl) throws IOException {
        if (publicUrl == null || publicUrl.isEmpty()) {
            return;
        }

        // Extract public ID from URL
        // URL format: https://res.cloudinary.com/cloud_name/image/upload/v1234567890/folder/public_id.jpg
        String[] parts = publicUrl.split("/");
        String fileName = parts[parts.length - 1];
        String publicId = "civicpulse/issues/" + fileName.substring(0, fileName.lastIndexOf('.'));

        cloudinary.uploader().destroy(publicId, ObjectUtils.emptyMap());
    }
}
