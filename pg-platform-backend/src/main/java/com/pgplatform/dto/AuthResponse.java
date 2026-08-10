package com.pgplatform.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class AuthResponse {
    private String token;
    private String type = "Bearer";
    private Long id;
    private String email;
    private String fullName;
    private String role;
    private boolean isVerified;
    private String profilePicUrl;

    public AuthResponse(String token, Long id, String email, String fullName, String role, boolean isVerified, String profilePicUrl) {
        this.token = token;
        this.id = id;
        this.email = email;
        this.fullName = fullName;
        this.role = role;
        this.isVerified = isVerified;
        this.profilePicUrl = profilePicUrl;
    }
}
