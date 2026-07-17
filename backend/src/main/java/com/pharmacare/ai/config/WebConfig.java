package com.pharmacare.ai.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import java.nio.file.Paths;

/**
 * Configures Spring MVC to serve static uploaded files
 * from the filesystem at the /uploads/** URL path.
 */
@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Value("${app.upload.dir:uploads/medicines}")
    private String uploadDir;

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        String basePath = Paths.get("uploads").toAbsolutePath().normalize().toUri().toString();

        // Serve medicine images
        registry.addResourceHandler("/uploads/medicines/**")
                .addResourceLocations(basePath + "medicines/");

        // Serve prescription documents (PDF/images)
        registry.addResourceHandler("/uploads/prescriptions/**")
                .addResourceLocations(basePath + "prescriptions/");
    }
}
