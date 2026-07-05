package com.sismop.dto.response;

import com.sismop.domain.enums.TipoUsuario;

import java.util.List;
import java.util.UUID;

public class JwtResponse {
    
    private String token;
    private String type = "Bearer";
    private UUID id;
    private String nome;
    private String email;
    private TipoUsuario tipoUsuario;
    private List<String> roles;
    
    public JwtResponse(String accessToken, UUID id, String nome, String email, TipoUsuario tipoUsuario, List<String> roles) {
        this.token = accessToken;
        this.id = id;
        this.nome = nome;
        this.email = email;
        this.tipoUsuario = tipoUsuario;
        this.roles = roles;
    }
    
    public String getAccessToken() {
        return token;
    }
    
    public void setAccessToken(String accessToken) {
        this.token = accessToken;
    }
    
    public String getTokenType() {
        return type;
    }
    
    public void setTokenType(String tokenType) {
        this.type = tokenType;
    }
    
    public UUID getId() {
        return id;
    }
    
    public void setId(UUID id) {
        this.id = id;
    }
    
    public String getEmail() {
        return email;
    }
    
    public void setEmail(String email) {
        this.email = email;
    }
    
    public String getNome() {
        return nome;
    }
    
    public void setNome(String nome) {
        this.nome = nome;
    }
    
    public TipoUsuario getTipoUsuario() {
        return tipoUsuario;
    }
    
    public void setTipoUsuario(TipoUsuario tipoUsuario) {
        this.tipoUsuario = tipoUsuario;
    }
    
    public List<String> getRoles() {
        return roles;
    }
}
