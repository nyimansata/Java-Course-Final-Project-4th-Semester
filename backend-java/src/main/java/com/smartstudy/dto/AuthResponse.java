package com.smartstudy.dto;

public class AuthResponse {
    public String token;
    public Long id;
    public String name;
    public String email;

    public AuthResponse(String token, Long id, String name, String email) {
        this.token = token;
        this.id = id;
        this.name = name;
        this.email = email;
    }
}
