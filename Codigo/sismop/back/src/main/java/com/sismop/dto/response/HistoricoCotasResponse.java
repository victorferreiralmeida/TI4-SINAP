package com.sismop.dto.response;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

public class HistoricoCotasResponse {
    
    private UUID fundoId;
    private String fundoNome;
    private String fundoCnpj;
    private LocalDate data;
    private BigDecimal valorCota;
    private String fonte;
    private String obtencao;
    private Boolean editadoManualmente;
    private LocalDateTime dataUltimaAlteracao;
    private String usuarioUltimaAlteracao;
    
    public HistoricoCotasResponse() {}
    
    public HistoricoCotasResponse(UUID fundoId, String fundoNome, String fundoCnpj, 
                                 LocalDate data, BigDecimal valorCota, String fonte, String obtencao) {
        this.fundoId = fundoId;
        this.fundoNome = fundoNome;
        this.fundoCnpj = fundoCnpj;
        this.data = data;
        this.valorCota = valorCota;
        this.fonte = fonte;
        this.obtencao = obtencao;
    }
    
    public HistoricoCotasResponse(UUID fundoId, String fundoNome, String fundoCnpj, 
                                 LocalDate data, BigDecimal valorCota, String fonte, String obtencao,
                                 Boolean editadoManualmente, LocalDateTime dataUltimaAlteracao, String usuarioUltimaAlteracao) {
        this.fundoId = fundoId;
        this.fundoNome = fundoNome;
        this.fundoCnpj = fundoCnpj;
        this.data = data;
        this.valorCota = valorCota;
        this.fonte = fonte;
        this.obtencao = obtencao;
        this.editadoManualmente = editadoManualmente;
        this.dataUltimaAlteracao = dataUltimaAlteracao;
        this.usuarioUltimaAlteracao = usuarioUltimaAlteracao;
    }
    
    public UUID getFundoId() {
        return fundoId;
    }
    
    public void setFundoId(UUID fundoId) {
        this.fundoId = fundoId;
    }
    
    public String getFundoNome() {
        return fundoNome;
    }
    
    public void setFundoNome(String fundoNome) {
        this.fundoNome = fundoNome;
    }
    
    public String getFundoCnpj() {
        return fundoCnpj;
    }
    
    public void setFundoCnpj(String fundoCnpj) {
        this.fundoCnpj = fundoCnpj;
    }
    
    public LocalDate getData() {
        return data;
    }
    
    public void setData(LocalDate data) {
        this.data = data;
    }
    
    public BigDecimal getValorCota() {
        return valorCota;
    }
    
    public void setValorCota(BigDecimal valorCota) {
        this.valorCota = valorCota;
    }
    
    public String getFonte() {
        return fonte;
    }
    
    public void setFonte(String fonte) {
        this.fonte = fonte;
    }
    
    public String getObtencao() {
        return obtencao;
    }
    
    public void setObtencao(String obtencao) {
        this.obtencao = obtencao;
    }
    
    public Boolean getEditadoManualmente() {
        return editadoManualmente;
    }
    
    public void setEditadoManualmente(Boolean editadoManualmente) {
        this.editadoManualmente = editadoManualmente;
    }
    
    public LocalDateTime getDataUltimaAlteracao() {
        return dataUltimaAlteracao;
    }
    
    public void setDataUltimaAlteracao(LocalDateTime dataUltimaAlteracao) {
        this.dataUltimaAlteracao = dataUltimaAlteracao;
    }
    
    public String getUsuarioUltimaAlteracao() {
        return usuarioUltimaAlteracao;
    }
    
    public void setUsuarioUltimaAlteracao(String usuarioUltimaAlteracao) {
        this.usuarioUltimaAlteracao = usuarioUltimaAlteracao;
    }
}
