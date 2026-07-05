package com.sismop.domain.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

import java.io.Serializable;
import java.util.Objects;
import java.util.UUID;

@Embeddable
public class ClienteUsuarioId implements Serializable {
    
    @Column(name = "id_cliente")
    private UUID clienteId;
    
    @Column(name = "id_usuario")
    private UUID usuarioId;
    
    public ClienteUsuarioId() {
    }
    
    public ClienteUsuarioId(UUID clienteId, UUID usuarioId) {
        this.clienteId = clienteId;
        this.usuarioId = usuarioId;
    }
    
    public UUID getClienteId() {
        return clienteId;
    }
    
    public void setClienteId(UUID clienteId) {
        this.clienteId = clienteId;
    }
    
    public UUID getUsuarioId() {
        return usuarioId;
    }
    
    public void setUsuarioId(UUID usuarioId) {
        this.usuarioId = usuarioId;
    }
    
    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof ClienteUsuarioId)) return false;
        ClienteUsuarioId that = (ClienteUsuarioId) o;
        return Objects.equals(clienteId, that.clienteId) && 
               Objects.equals(usuarioId, that.usuarioId);
    }
    
    @Override
    public int hashCode() {
        return Objects.hash(clienteId, usuarioId);
    }
}

