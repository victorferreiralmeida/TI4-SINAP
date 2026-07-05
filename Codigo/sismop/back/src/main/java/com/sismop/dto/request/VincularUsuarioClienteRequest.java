package com.sismop.dto.request;

import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public class VincularUsuarioClienteRequest {
    
    @NotNull(message = "O ID do usuário é obrigatório")
    private UUID usuarioId;
    
    @NotNull(message = "O ID do cliente é obrigatório")
    private UUID clienteId;
    
    public VincularUsuarioClienteRequest() {
    }
    
    public VincularUsuarioClienteRequest(UUID usuarioId, UUID clienteId) {
        this.usuarioId = usuarioId;
        this.clienteId = clienteId;
    }
    
    public UUID getUsuarioId() {
        return usuarioId;
    }
    
    public void setUsuarioId(UUID usuarioId) {
        this.usuarioId = usuarioId;
    }
    
    public UUID getClienteId() {
        return clienteId;
    }
    
    public void setClienteId(UUID clienteId) {
        this.clienteId = clienteId;
    }
}

