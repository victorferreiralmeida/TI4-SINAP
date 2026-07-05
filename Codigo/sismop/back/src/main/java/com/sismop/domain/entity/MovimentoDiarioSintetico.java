package com.sismop.domain.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "movimentos_diarios_sinteticos")
public class MovimentoDiarioSintetico extends BaseEntity {
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_conta", nullable = false)
    private ContaBancaria conta;
    
    @NotNull
    @Column(nullable = false)
    private LocalDate data;
    
    @Column(name = "credito_total", precision = 15, scale = 2)
    private BigDecimal creditoTotal = BigDecimal.ZERO;
    
    @Column(name = "debito_total", precision = 15, scale = 2)
    private BigDecimal debitoTotal = BigDecimal.ZERO;
    
    @Column(name = "aplicacao_total", precision = 15, scale = 2)
    private BigDecimal aplicacaoTotal = BigDecimal.ZERO;
    
    @Column(name = "resgate_total", precision = 15, scale = 2)
    private BigDecimal resgateTotal = BigDecimal.ZERO;
    
    @OneToMany(mappedBy = "movimentoSintetico", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Set<HistoricoContaAtivo> historicosAtivos = new HashSet<>();
    
    
    public MovimentoDiarioSintetico() {}
    
    public MovimentoDiarioSintetico(ContaBancaria conta, LocalDate data) {
        this.conta = conta;
        this.data = data;
        this.creditoTotal = BigDecimal.ZERO;
        this.debitoTotal = BigDecimal.ZERO;
        this.aplicacaoTotal = BigDecimal.ZERO;
        this.resgateTotal = BigDecimal.ZERO;
    }
    
    
    public ContaBancaria getConta() {
        return conta;
    }
    
    public void setConta(ContaBancaria conta) {
        this.conta = conta;
    }
    
    public LocalDate getData() {
        return data;
    }
    
    public void setData(LocalDate data) {
        this.data = data;
    }
    
    public BigDecimal getCreditoTotal() {
        return creditoTotal;
    }
    
    public void setCreditoTotal(BigDecimal creditoTotal) {
        this.creditoTotal = creditoTotal;
    }
    
    public BigDecimal getDebitoTotal() {
        return debitoTotal;
    }
    
    public void setDebitoTotal(BigDecimal debitoTotal) {
        this.debitoTotal = debitoTotal;
    }
    
    public BigDecimal getAplicacaoTotal() {
        return aplicacaoTotal;
    }
    
    public void setAplicacaoTotal(BigDecimal aplicacaoTotal) {
        this.aplicacaoTotal = aplicacaoTotal;
    }
    
    public BigDecimal getResgateTotal() {
        return resgateTotal;
    }
    
    public void setResgateTotal(BigDecimal resgateTotal) {
        this.resgateTotal = resgateTotal;
    }
    
    public Set<HistoricoContaAtivo> getHistoricosAtivos() {
        return historicosAtivos;
    }
    
    public void setHistoricosAtivos(Set<HistoricoContaAtivo> historicosAtivos) {
        this.historicosAtivos = historicosAtivos;
    }
}
