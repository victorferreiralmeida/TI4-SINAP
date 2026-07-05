package com.sismop.dto.response;

import java.time.LocalDateTime;
import java.util.UUID;

public class FundoAtivoResponse {
    
    private UUID id;
    private String cnpjFundo;
    private String nome;
    private String administrador;
    private String classe;
    private String urlCotaAnbima;
    private String codigoAnbima;
    private Boolean isCef;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    public FundoAtivoResponse() {}
    
    public FundoAtivoResponse(UUID id, String cnpjFundo, String nome, String administrador, 
                             String classe, String urlCotaAnbima, String codigoAnbima, 
                             Boolean isCef, LocalDateTime createdAt, LocalDateTime updatedAt) {
        this.id = id;
        this.cnpjFundo = cnpjFundo;
        this.nome = nome;
        this.administrador = administrador;
        this.classe = classe;
        this.urlCotaAnbima = urlCotaAnbima;
        this.codigoAnbima = codigoAnbima;
        this.isCef = isCef;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }
    
    public UUID getId() {
        return id;
    }
    
    public void setId(UUID id) {
        this.id = id;
    }
    
    public String getCnpjFundo() {
        return cnpjFundo;
    }
    
    public void setCnpjFundo(String cnpjFundo) {
        this.cnpjFundo = cnpjFundo;
    }
    
    public String getNome() {
        return nome;
    }
    
    public void setNome(String nome) {
        this.nome = nome;
    }
    
    public String getAdministrador() {
        return administrador;
    }
    
    public void setAdministrador(String administrador) {
        this.administrador = administrador;
    }
    
    public String getClasse() {
        return classe;
    }
    
    public void setClasse(String classe) {
        this.classe = classe;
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
    
    public String getUrlCotaAnbima() {
        return urlCotaAnbima;
    }
    
    public void setUrlCotaAnbima(String urlCotaAnbima) {
        this.urlCotaAnbima = urlCotaAnbima;
    }
    
    public String getCodigoAnbima() {
        return codigoAnbima;
    }
    
    public void setCodigoAnbima(String codigoAnbima) {
        this.codigoAnbima = codigoAnbima;
    }
    
    public Boolean getIsCef() {
        return isCef;
    }
    
    public void setIsCef(Boolean isCef) {
        this.isCef = isCef;
    }
}
