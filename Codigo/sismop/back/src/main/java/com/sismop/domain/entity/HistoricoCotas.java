package com.sismop.domain.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "historicos_cotas")
public class HistoricoCotas {
    
    @EmbeddedId
    private HistoricoCotasId id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("fundoId")
    @JoinColumn(name = "id_fundo")
    private FundoAtivo fundo;
    
    @NotNull
    @Column(name = "valor_cota", nullable = false, precision = 13, scale = 5)
    private BigDecimal valorCota;
    
    @Column(length = 50)
    private String fonte;
    
    @Column(length = 50)
    private String obtencao;
    
    @Column(name = "editado_manualmente")
    private Boolean editadoManualmente = false;
    
    @Column(name = "data_ultima_alteracao")
    private LocalDateTime dataUltimaAlteracao;
    
    @Column(name = "usuario_ultima_alteracao", length = 100)
    private String usuarioUltimaAlteracao;
    
    
    public HistoricoCotas() {}
    
    public HistoricoCotas(FundoAtivo fundo, LocalDate data, BigDecimal valorCota) {
        this.fundo = fundo;
        this.valorCota = valorCota;
        this.id = new HistoricoCotasId(fundo.getId(), data);
    }
    
    
    public HistoricoCotasId getId() {
        return id;
    }
    
    public void setId(HistoricoCotasId id) {
        this.id = id;
    }
    
    public FundoAtivo getFundo() {
        return fundo;
    }
    
    public void setFundo(FundoAtivo fundo) {
        this.fundo = fundo;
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
