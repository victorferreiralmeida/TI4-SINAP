package com.sismop.domain.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "saldos_bancarios_publicados")
public class SaldoBancarioPublicado {
    
    @EmbeddedId
    private SaldoBancarioPublicadoId id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("contaId")
    @JoinColumn(name = "id_conta")
    private ContaBancaria conta;
    
    @Column(name = "saldo_inicial", precision = 15, scale = 2)
    private BigDecimal saldoInicial;
    
    @Column(name = "saldo_final", precision = 15, scale = 2)
    private BigDecimal saldoFinal;
    
    @Column(name = "status_publicacao", length = 20)
    private String statusPublicacao;
    
    
    public SaldoBancarioPublicado() {}
    
    public SaldoBancarioPublicado(ContaBancaria conta, LocalDate data) {
        this.conta = conta;
        this.id = new SaldoBancarioPublicadoId(conta.getId(), data);
    }
    
    
    public SaldoBancarioPublicadoId getId() {
        return id;
    }
    
    public void setId(SaldoBancarioPublicadoId id) {
        this.id = id;
    }
    
    public ContaBancaria getConta() {
        return conta;
    }
    
    public void setConta(ContaBancaria conta) {
        this.conta = conta;
    }
    
    public BigDecimal getSaldoInicial() {
        return saldoInicial;
    }
    
    public void setSaldoInicial(BigDecimal saldoInicial) {
        this.saldoInicial = saldoInicial;
    }
    
    public BigDecimal getSaldoFinal() {
        return saldoFinal;
    }
    
    public void setSaldoFinal(BigDecimal saldoFinal) {
        this.saldoFinal = saldoFinal;
    }
    
    public String getStatusPublicacao() {
        return statusPublicacao;
    }
    
    public void setStatusPublicacao(String statusPublicacao) {
        this.statusPublicacao = statusPublicacao;
    }
}
