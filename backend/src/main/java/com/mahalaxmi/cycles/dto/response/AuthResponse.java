package com.mahalaxmi.cycles.dto.response;

import java.util.List;

public class AuthResponse {
    private String token;
    private String adminId;
    private String name;
    private List<String> usernames;

    public AuthResponse() {}
    public AuthResponse(String token, String adminId, String name, List<String> usernames) {
        this.token = token;
        this.adminId = adminId;
        this.name = name;
        this.usernames = usernames;
    }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }
    public String getAdminId() { return adminId; }
    public void setAdminId(String adminId) { this.adminId = adminId; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public List<String> getUsernames() { return usernames; }
    public void setUsernames(List<String> usernames) { this.usernames = usernames; }
}
