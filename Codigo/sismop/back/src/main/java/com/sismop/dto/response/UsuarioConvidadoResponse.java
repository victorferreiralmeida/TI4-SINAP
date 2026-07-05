package com.sismop.dto.response;

import com.sismop.domain.entity.UsuarioConvidado;

import java.time.LocalDateTime;
import java.util.UUID;

public class UsuarioConvidadoResponse {
    
    private UUID id;
    private UUID clienteId;
    private String clienteRazaoSocial;
    private UUID conviteId;
    private String email;
    private String nome;
    private String telefone;
    private Boolean aceito;
    private String tokenAtivacao;
    private LocalDateTime tokenExpiracao;
    private Boolean senhaDefinida;
    private UUID usuarioCriadoId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    public UsuarioConvidadoResponse() {}
    
    public UsuarioConvidadoResponse(UsuarioConvidado usuarioConvidado) {
        this.id = usuarioConvidado.getId();
        this.clienteId = usuarioConvidado.getCliente().getId();
        this.clienteRazaoSocial = usuarioConvidado.getCliente().getRazaoSocial();
        if (usuarioConvidado.getConvite() != null) {
            this.conviteId = usuarioConvidado.getConvite().getId();
        }
        this.email = usuarioConvidado.getEmail();
        this.nome = usuarioConvidado.getNome();
        this.telefone = usuarioConvidado.getTelefone();
        this.aceito = usuarioConvidado.getAceito();
        this.tokenAtivacao = usuarioConvidado.getTokenAtivacao();
        this.tokenExpiracao = usuarioConvidado.getTokenExpiracao();
        this.senhaDefinida = usuarioConvidado.getSenhaDefinida();
        if (usuarioConvidado.getUsuarioCriado() != null) {
            this.usuarioCriadoId = usuarioConvidado.getUsuarioCriado().getId();
        }
        this.createdAt = usuarioConvidado.getCreatedAt();
        this.updatedAt = usuarioConvidado.getUpdatedAt();
    }
    
    public UUID getId() {
        return id;
    }
    
    public void setId(UUID id) {
        this.id = id;
    }
    
    public UUID getClienteId() {
        return clienteId;
    }
    
    public void setClienteId(UUID clienteId) {
        this.clienteId = clienteId;
    }
    
    public String getClienteRazaoSocial() {
        return clienteRazaoSocial;
    }
    
    public void setClienteRazaoSocial(String clienteRazaoSocial) {
        this.clienteRazaoSocial = clienteRazaoSocial;
    }
    
    public UUID getConviteId() {
        return conviteId;
    }
    
    public void setConviteId(UUID conviteId) {
        this.conviteId = conviteId;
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
    
    public String getTelefone() {
        return telefone;
    }
    
    public void setTelefone(String telefone) {
        this.telefone = telefone;
    }
    
    public Boolean getAceito() {
        return aceito;
    }
    
    public void setAceito(Boolean aceito) {
        this.aceito = aceito;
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
    
    public String getTokenAtivacao() {
        return tokenAtivacao;
    }
    
    public void setTokenAtivacao(String tokenAtivacao) {
        this.tokenAtivacao = tokenAtivacao;
    }
    
    public LocalDateTime getTokenExpiracao() {
        return tokenExpiracao;
    }
    
    public void setTokenExpiracao(LocalDateTime tokenExpiracao) {
        this.tokenExpiracao = tokenExpiracao;
    }
    
    public Boolean getSenhaDefinida() {
        return senhaDefinida;
    }
    
    public void setSenhaDefinida(Boolean senhaDefinida) {
        this.senhaDefinida = senhaDefinida;
    }
    
    public UUID getUsuarioCriadoId() {
        return usuarioCriadoId;
    }
    
    public void setUsuarioCriadoId(UUID usuarioCriadoId) {
        this.usuarioCriadoId = usuarioCriadoId;
    }
}

