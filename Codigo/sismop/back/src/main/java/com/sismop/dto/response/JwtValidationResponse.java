package com.sismop.dto.response;

public class JwtValidationResponse {
    
    private boolean valid;
    private String message;
    private String email;
    private String role;
    private String tipoUsuario;
    
    public JwtValidationResponse() {}
    
    public JwtValidationResponse(boolean valid, String message) {
        this.valid = valid;
        this.message = message;
    }
    
    public JwtValidationResponse(boolean valid, String message, String email, String role, String tipoUsuario) {
        this.valid = valid;
        this.message = message;
        this.email = email;
        this.role = role;
        this.tipoUsuario = tipoUsuario;
    }
    
    public boolean isValid() {
        return valid;
    }
    
    public void setValid(boolean valid) {
        this.valid = valid;
    }
    
    public String getMessage() {
        return message;
    }
    
    public void setMessage(String message) {
        this.message = message;
    }
    
    public String getEmail() {
        return email;
    }
    
    public void setEmail(String email) {
        this.email = email;
    }
    
    public String getRole() {
        return role;
    }
    
    public void setRole(String role) {
        this.role = role;
    }
    
    public String getTipoUsuario() {
        return tipoUsuario;
    }
    
    public void setTipoUsuario(String tipoUsuario) {
        this.tipoUsuario = tipoUsuario;
    }
}
