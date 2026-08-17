package com.equityhut.backend.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "equityhut.demo")
public record DemoProperties(boolean enabled, String email) {
}
