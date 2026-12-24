package com.mahalaxmi.cycles.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

@Service
public class BrevoEmailService {

    private static final Logger log = LoggerFactory.getLogger(BrevoEmailService.class);

    private final RestClient restClient;
    private final String apiKey;
    private final String senderEmail;
    private final String senderName;
    private final String ownerEmail;

    public BrevoEmailService(
            @Value("${app.brevo.api-key:}") String apiKey,
            @Value("${app.brevo.sender-email:tusharparekh222@gmail.com}") String senderEmail,
            @Value("${app.brevo.sender-name:MahaLaxmi Cycles}") String senderName,
            @Value("${app.brevo.owner-email:tusharparekh222@gmail.com}") String ownerEmail) {
        this.apiKey = apiKey != null ? apiKey.trim() : "";
        this.senderEmail = senderEmail;
        this.senderName = senderName;
        this.ownerEmail = ownerEmail;
        this.restClient = RestClient.builder().baseUrl("https://api.brevo.com/v3").build();
    }

    public boolean isConfigured() {
        return !apiKey.isEmpty();
    }

    public void sendEmail(String toEmail, String toName, String subject, String htmlContent) {
        if (apiKey.isEmpty() || toEmail == null || toEmail.isBlank()) {
            log.info("Brevo email skipped (API key missing or blank recipient). Subject='{}', To='{}'", subject, toEmail);
            return;
        }
        try {
            Map<String, Object> body = Map.of(
                    "sender", Map.of("email", senderEmail, "name", senderName),
                    "to", List.of(Map.of("email", toEmail, "name", toName != null ? toName : toEmail)),
                    "subject", subject,
                    "htmlContent", htmlContent
            );
            restClient.post()
                    .uri("/smtp/email")
                    .header("api-key", apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .toBodilessEntity();
            log.info("Brevo email sent to {} with subject '{}'", toEmail, subject);
        } catch (Exception ex) {
            log.warn("Brevo email failed (non-blocking): {}", ex.getMessage());
        }
    }

    public void sendEnquiryNotification(String customerName, String mobile, String customerEmail, String topic, String message) {
        String safeTopic = (topic == null || topic.isBlank()) ? "General Enquiry" : topic;
        String html = "<h3>New Website Enquiry — MahaLaxmi Cycles</h3>"
                + "<p><strong>Enquiry About:</strong> " + escape(safeTopic) + "</p>"
                + "<p><strong>Customer Name:</strong> " + escape(customerName) + "</p>"
                + "<p><strong>Mobile:</strong> " + escape(mobile) + "</p>"
                + "<p><strong>Email:</strong> " + escape(customerEmail) + "</p>"
                + "<p><strong>Message:</strong><br/>" + escape(message) + "</p>";
        sendEmail(ownerEmail, senderName, safeTopic + " — Website Enquiry", html);
    }

    public void sendPasswordResetEmail(String toEmail, String adminName, String resetCode) {
        String html = "<h3>Password Reset Request — MahaLaxmi Cycles</h3>"
                + "<p>Hello " + escape(adminName) + ",</p>"
                + "<p>Your 6-digit password reset code is: <strong style='font-size:18px;'>" + escape(resetCode) + "</strong></p>"
                + "<p>This code expires in 15 minutes.</p>";
        sendEmail(toEmail, adminName, "MahaLaxmi Cycles Admin Password Reset", html);
    }

    private String escape(String s) {
        if (s == null) return "";
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;");
    }
}
