package com.sismop.dto.response;

import com.sismop.domain.entity.ArquivoRecebido;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

public class ArquivoRecebidoResponse {
    
    private UUID id;
    private String bancoOrigem;
    private String formato;
    private LocalDate dataReferencia;
    private String hash;
    private String caminho;
    private String versao;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    // Estatísticas de processamento
    private Long totalLinhas;
    private Long totalErros;
    private Long totalAvisos;
    private Long totalMovimentos;
    
    
    public ArquivoRecebidoResponse() {}
    
    public ArquivoRecebidoResponse(ArquivoRecebido arquivo) {
        this.id = arquivo.getId();
        this.bancoOrigem = arquivo.getBancoOrigem();
        this.formato = arquivo.getFormato();
        this.dataReferencia = arquivo.getDataReferencia();
        this.hash = arquivo.getHash();
        this.caminho = arquivo.getCaminho();
        this.versao = arquivo.getVersao();
        this.createdAt = arquivo.getCreatedAt();
        this.updatedAt = arquivo.getUpdatedAt();
    }
    
    
    public UUID getId() {
        return id;
    }
    
    public void setId(UUID id) {
        this.id = id;
    }
    
    public String getBancoOrigem() {
        return bancoOrigem;
    }
    
    public void setBancoOrigem(String bancoOrigem) {
        this.bancoOrigem = bancoOrigem;
    }
    
    public String getFormato() {
        return formato;
    }
    
    public void setFormato(String formato) {
        this.formato = formato;
    }
    
    public LocalDate getDataReferencia() {
        return dataReferencia;
    }
    
    public void setDataReferencia(LocalDate dataReferencia) {
        this.dataReferencia = dataReferencia;
    }
    
    public String getHash() {
        return hash;
    }
    
    public void setHash(String hash) {
        this.hash = hash;
    }
    
    public String getCaminho() {
        return caminho;
    }
    
    public void setCaminho(String caminho) {
        this.caminho = caminho;
    }
    
    public String getVersao() {
        return versao;
    }
    
    public void setVersao(String versao) {
        this.versao = versao;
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
    
    public Long getTotalLinhas() {
        return totalLinhas;
    }
    
    public void setTotalLinhas(Long totalLinhas) {
        this.totalLinhas = totalLinhas;
    }
    
    public Long getTotalErros() {
        return totalErros;
    }
    
    public void setTotalErros(Long totalErros) {
        this.totalErros = totalErros;
    }
    
    public Long getTotalAvisos() {
        return totalAvisos;
    }
    
    public void setTotalAvisos(Long totalAvisos) {
        this.totalAvisos = totalAvisos;
    }
    
    public Long getTotalMovimentos() {
        return totalMovimentos;
    }
    
    public void setTotalMovimentos(Long totalMovimentos) {
        this.totalMovimentos = totalMovimentos;
    }
}

