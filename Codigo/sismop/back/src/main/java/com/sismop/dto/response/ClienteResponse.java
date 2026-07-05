package com.sismop.dto.response;

import com.sismop.domain.entity.Cliente;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

public class ClienteResponse {
    
    private UUID id;
    private String razaoSocial;
    private String cnpj;
    private String inscricaoEstadual;
    private String endereco;
    private BigDecimal patrimonioLiquido;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    public ClienteResponse() {}
    
    public ClienteResponse(Cliente cliente) {
        this.id = cliente.getId();
        this.razaoSocial = cliente.getRazaoSocial();
        this.cnpj = cliente.getCnpj();
        this.inscricaoEstadual = cliente.getInscricaoEstadual();
        this.endereco = cliente.getEndereco();
        this.createdAt = cliente.getCreatedAt();
        this.updatedAt = cliente.getUpdatedAt();
    }
    
    public UUID getId() {
        return id;
    }
    
    public void setId(UUID id) {
        this.id = id;
    }
    
    public String getRazaoSocial() {
        return razaoSocial;
    }
    
    public void setRazaoSocial(String razaoSocial) {
        this.razaoSocial = razaoSocial;
    }
    
    public String getCnpj() {
        return cnpj;
    }
    
    public void setCnpj(String cnpj) {
        this.cnpj = cnpj;
    }
    
    public String getInscricaoEstadual() {
        return inscricaoEstadual;
    }
    
    public void setInscricaoEstadual(String inscricaoEstadual) {
        this.inscricaoEstadual = inscricaoEstadual;
    }
    
    public String getEndereco() {
        return endereco;
    }
    
    public void setEndereco(String endereco) {
        this.endereco = endereco;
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
    
    public BigDecimal getPatrimonioLiquido() {
        return patrimonioLiquido;
    }
    
    public void setPatrimonioLiquido(BigDecimal patrimonioLiquido) {
        this.patrimonioLiquido = patrimonioLiquido;
    }
}
