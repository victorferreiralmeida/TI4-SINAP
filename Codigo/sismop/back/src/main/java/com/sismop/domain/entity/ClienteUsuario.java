package com.sismop.domain.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "cliente_usuarios")
public class ClienteUsuario {
    
    @EmbeddedId
    private ClienteUsuarioId id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("clienteId")
    @JoinColumn(name = "id_cliente")
    private Cliente cliente;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("usuarioId")
    @JoinColumn(name = "id_usuario")
    private Usuario usuario;
    
    @NotNull
    @Column(name = "data_vinculo", nullable = false)
    private LocalDate dataVinculo;
    
    @NotNull
    @Column(nullable = false)
    private Boolean ativo = true;
    
    
    public ClienteUsuario() {}
    
    public ClienteUsuario(Cliente cliente, Usuario usuario, LocalDate dataVinculo) {
        this.cliente = cliente;
        this.usuario = usuario;
        this.dataVinculo = dataVinculo;
        this.id = new ClienteUsuarioId(cliente.getId(), usuario.getId());
        this.ativo = true;
    }
    
    
    public ClienteUsuarioId getId() {
        return id;
    }
    
    public void setId(ClienteUsuarioId id) {
        this.id = id;
    }
    
    public Cliente getCliente() {
        return cliente;
    }
    
    public void setCliente(Cliente cliente) {
        this.cliente = cliente;
    }
    
    public Usuario getUsuario() {
        return usuario;
    }
    
    public void setUsuario(Usuario usuario) {
        this.usuario = usuario;
    }
    
    public LocalDate getDataVinculo() {
        return dataVinculo;
    }
    
    public void setDataVinculo(LocalDate dataVinculo) {
        this.dataVinculo = dataVinculo;
    }
    
    public Boolean getAtivo() {
        return ativo;
    }
    
    public void setAtivo(Boolean ativo) {
        this.ativo = ativo;
    }
}

