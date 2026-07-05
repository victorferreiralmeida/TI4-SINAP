package com.sismop.dto.response;

import com.sismop.domain.entity.Banco;

import java.time.LocalDateTime;
import java.util.UUID;

public class BancoResponse {
    
    private UUID id;
    private String ispb;
    private String compe;
    private String nome;
    private String cnpj;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    
    public BancoResponse() {}
    
    public BancoResponse(Banco banco) {
        this.id = banco.getId();
        this.ispb = banco.getIspb();
        this.compe = banco.getCompe();
        this.nome = banco.getNome();
        this.cnpj = banco.getCnpj();
        this.createdAt = banco.getCreatedAt();
        this.updatedAt = banco.getUpdatedAt();
    }
    
    
    public UUID getId() {
        return id;
    }
    
    public void setId(UUID id) {
        this.id = id;
    }
    
    public String getIspb() {
        return ispb;
    }
    
    public void setIspb(String ispb) {
        this.ispb = ispb;
    }
    
    public String getCompe() {
        return compe;
    }
    
    public void setCompe(String compe) {
        this.compe = compe;
    }
    
    public String getNome() {
        return nome;
    }
    
    public void setNome(String nome) {
        this.nome = nome;
    }
    
    public String getCnpj() {
        return cnpj;
    }
    
    public void setCnpj(String cnpj) {
        this.cnpj = cnpj;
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

