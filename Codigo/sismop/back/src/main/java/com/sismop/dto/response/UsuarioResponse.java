package com.sismop.dto.response;

import com.sismop.domain.entity.Usuario;
import com.sismop.domain.enums.StatusUsuario;
import com.sismop.domain.enums.TipoUsuario;

import java.time.LocalDateTime;
import java.util.UUID;

public class UsuarioResponse {
    
    private UUID id;
    private String nome;
    private String email;
    private String telefone;
    private TipoUsuario tipo;
    private StatusUsuario status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    public UsuarioResponse() {}
    
    public UsuarioResponse(Usuario usuario) {
        this.id = usuario.getId();
        this.nome = usuario.getNome();
        this.email = usuario.getEmail();
        this.telefone = usuario.getTelefone();
        this.tipo = usuario.getTipo();
        this.status = usuario.getStatus();
        this.createdAt = usuario.getCreatedAt();
        this.updatedAt = usuario.getUpdatedAt();
    }
    
    public UUID getId() {
        return id;
    }
    
    public void setId(UUID id) {
        this.id = id;
    }
    
    public String getNome() {
        return nome;
    }
    
    public void setNome(String nome) {
        this.nome = nome;
    }
    
    public String getEmail() {
        return email;
    }
    
    public void setEmail(String email) {
        this.email = email;
    }
    
    public String getTelefone() {
        return telefone;
    }
    
    public void setTelefone(String telefone) {
        this.telefone = telefone;
    }
    
    public TipoUsuario getTipo() {
        return tipo;
    }
    
    public void setTipo(TipoUsuario tipo) {
        this.tipo = tipo;
    }
    
    public StatusUsuario getStatus() {
        return status;
    }
    
    public void setStatus(StatusUsuario status) {
        this.status = status;
    }
    
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
    
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
    
    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
    
    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
