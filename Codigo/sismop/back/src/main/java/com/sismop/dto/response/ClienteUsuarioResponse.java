package com.sismop.dto.response;

import com.sismop.domain.entity.ClienteUsuario;

import java.time.LocalDate;
import java.util.UUID;

public class ClienteUsuarioResponse {
    
    private UUID clienteId;
    private String clienteRazaoSocial;
    private String clienteCnpj;
    private UUID usuarioId;
    private String usuarioNome;
    private String usuarioEmail;
    private LocalDate dataVinculo;
    private Boolean ativo;
    
    public ClienteUsuarioResponse() {
    }
    
    public ClienteUsuarioResponse(ClienteUsuario clienteUsuario) {
        this.clienteId = clienteUsuario.getCliente().getId();
        this.clienteRazaoSocial = clienteUsuario.getCliente().getRazaoSocial();
        this.clienteCnpj = clienteUsuario.getCliente().getCnpj();
        this.usuarioId = clienteUsuario.getUsuario().getId();
        this.usuarioNome = clienteUsuario.getUsuario().getNome();
        this.usuarioEmail = clienteUsuario.getUsuario().getEmail();
        this.dataVinculo = clienteUsuario.getDataVinculo();
        this.ativo = clienteUsuario.getAtivo();
    }
    
    // Getters e Setters
    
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
    
    public String getClienteCnpj() {
        return clienteCnpj;
    }
    
    public void setClienteCnpj(String clienteCnpj) {
        this.clienteCnpj = clienteCnpj;
    }
    
    public UUID getUsuarioId() {
        return usuarioId;
    }
    
    public void setUsuarioId(UUID usuarioId) {
        this.usuarioId = usuarioId;
    }
    
    public String getUsuarioNome() {
        return usuarioNome;
    }
    
    public void setUsuarioNome(String usuarioNome) {
        this.usuarioNome = usuarioNome;
    }
    
    public String getUsuarioEmail() {
        return usuarioEmail;
    }
    
    public void setUsuarioEmail(String usuarioEmail) {
        this.usuarioEmail = usuarioEmail;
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

