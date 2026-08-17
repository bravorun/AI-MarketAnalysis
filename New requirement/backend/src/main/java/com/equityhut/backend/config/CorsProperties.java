package com.equityhut.backend.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.List;

@ConfigurationProperties(prefix = "equityhut.cors")
public record CorsProperties(List<String> allowedOrigins) {
}
