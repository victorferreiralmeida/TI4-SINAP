package com.sismop.dto.response;

import com.sismop.domain.entity.MovimentoBancario;
import com.sismop.domain.enums.Natureza;
import com.sismop.domain.enums.OrigemMov;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

public class MovimentoBancarioResponse {
    
    private UUID id;
    private LocalDateTime dataHora;
    private BigDecimal valor;
    private Natureza natureza;
    private String historicoTxt;
    private String nossoNumero;
    private String nsu;
    private OrigemMov origem;
    
    // Dados da conta
    private UUID contaId;
    private String contaNumero;
    private String bancoNome;
    private String bancoCompe;
    
    private LocalDateTime createdAt;
    
    
    public MovimentoBancarioResponse() {}
    
    public MovimentoBancarioResponse(MovimentoBancario movimento) {
        this.id = movimento.getId();
        this.dataHora = movimento.getDataHora();
        this.valor = movimento.getValor();
        this.natureza = movimento.getNatureza();
        this.historicoTxt = movimento.getHistoricoTxt();
        this.nossoNumero = movimento.getNossoNumero();
        this.nsu = movimento.getNsu();
        this.origem = movimento.getOrigem();
        this.createdAt = movimento.getCreatedAt();
        
        if (movimento.getConta() != null) {
            this.contaId = movimento.getConta().getId();
            this.contaNumero = movimento.getConta().getNumero();
            
            if (movimento.getConta().getBanco() != null) {
                this.bancoNome = movimento.getConta().getBanco().getNome();
                this.bancoCompe = movimento.getConta().getBanco().getCompe();
            }
        }
    }
    
    // Getters e Setters
    public UUID getId() {
        return id;
    }
    
    public void setId(UUID id) {
        this.id = id;
    }
    
    public LocalDateTime getDataHora() {
        return dataHora;
    }
    
    public void setDataHora(LocalDateTime dataHora) {
        this.dataHora = dataHora;
    }
    
    public BigDecimal getValor() {
        return valor;
    }
    
    public void setValor(BigDecimal valor) {
        this.valor = valor;
    }
    
    public Natureza getNatureza() {
        return natureza;
    }
    
    public void setNatureza(Natureza natureza) {
        this.natureza = natureza;
    }
    
    public String getHistoricoTxt() {
        return historicoTxt;
    }
    
    public void setHistoricoTxt(String historicoTxt) {
        this.historicoTxt = historicoTxt;
    }
    
    public String getNossoNumero() {
        return nossoNumero;
    }
    
    public void setNossoNumero(String nossoNumero) {
        this.nossoNumero = nossoNumero;
    }
    
    public String getNsu() {
        return nsu;
    }
    
    public void setNsu(String nsu) {
        this.nsu = nsu;
    }
    
    public OrigemMov getOrigem() {
        return origem;
    }
    
    public void setOrigem(OrigemMov origem) {
        this.origem = origem;
    }
    
    public UUID getContaId() {
        return contaId;
    }
    
    public void setContaId(UUID contaId) {
        this.contaId = contaId;
    }
    
    public String getContaNumero() {
        return contaNumero;
    }
    
    public void setContaNumero(String contaNumero) {
        this.contaNumero = contaNumero;
    }
    
    public String getBancoNome() {
        return bancoNome;
    }
    
    public void setBancoNome(String bancoNome) {
        this.bancoNome = bancoNome;
    }
    
    public String getBancoCompe() {
        return bancoCompe;
    }
    
    public void setBancoCompe(String bancoCompe) {
        this.bancoCompe = bancoCompe;
    }
    
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
    
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}

