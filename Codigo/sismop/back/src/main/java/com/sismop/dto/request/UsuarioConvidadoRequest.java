package com.sismop.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.UUID;

public class UsuarioConvidadoRequest {
    
    // ClienteId é opcional para CLIENTE (será obtido automaticamente)
    // Obrigatório apenas para BACKOFFICE
    private UUID clienteId;
    
    @Email
    @NotBlank
    @Size(max = 150)
    private String email;
    
    @Size(max = 100)
    private String nome;
    
    @Size(max = 20)
    private String telefone;
    
    public UsuarioConvidadoRequest() {}
    
    public UsuarioConvidadoRequest(UUID clienteId, String email) {
        this.clienteId = clienteId;
        this.email = email;
    }
    
    public UUID getClienteId() {
        return clienteId;
    }
    
    public void setClienteId(UUID clienteId) {
        this.clienteId = clienteId;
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
}

