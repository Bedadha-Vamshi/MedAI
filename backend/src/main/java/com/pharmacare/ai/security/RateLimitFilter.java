package com.pharmacare.ai.security;

import jakarta.servlet.*;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import java.io.IOException;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.TimeUnit;

@Component
@Slf4j
public class RateLimitFilter implements Filter {

    // Simple IP to request tracking map
    private final Map<String, RequestTracker> trackers = new ConcurrentHashMap<>();
    
    private static final int MAX_REQUESTS_PER_MINUTE = 200;

    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)
            throws IOException, ServletException {
        
        HttpServletRequest httpRequest = (HttpServletRequest) request;
        HttpServletResponse httpResponse = (HttpServletResponse) response;

        // Skip non-API paths
        String path = httpRequest.getServletPath();
        if (!path.startsWith("/api") && !path.startsWith("/auth")) {
            chain.doFilter(request, response);
            return;
        }

        String ip = httpRequest.getRemoteAddr();
        long now = System.currentTimeMillis();
        
        RequestTracker tracker = trackers.compute(ip, (key, value) -> {
            if (value == null || now - value.windowStart > TimeUnit.MINUTES.toMillis(1)) {
                return new RequestTracker(now, 1);
            } else {
                value.count++;
                return value;
            }
        });

        if (tracker.count > MAX_REQUESTS_PER_MINUTE) {
            log.warn("Rate limit exceeded for IP: {} - Path: {}", ip, path);
            httpResponse.setStatus(429); // Too Many Requests
            httpResponse.setContentType("application/json");
            httpResponse.getWriter().write("{\"error\": \"Too Many Requests\", \"message\": \"Rate limit exceeded. Try again in a minute.\"}");
            return;
        }

        chain.doFilter(request, response);
    }

    private static class RequestTracker {
        private final long windowStart;
        private int count;

        public RequestTracker(long windowStart, int count) {
            this.windowStart = windowStart;
            this.count = count;
        }
    }
}
