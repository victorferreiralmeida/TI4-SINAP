package com.sismop.domain.entity;

import com.sismop.domain.enums.Natureza;
import com.sismop.domain.enums.OrigemMov;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "movimentos_bancarios")
public class MovimentoBancario extends BaseEntity {
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_conta", nullable = false)
    private ContaBancaria conta;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_arquivo")
    private ArquivoRecebido arquivo;
    
    @NotNull
    @Column(name = "data_hora", nullable = false)
    private LocalDateTime dataHora;
    
    @NotNull
    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal valor;
    
    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 1)
    private Natureza natureza;
    
    @Column(name = "historico_txt", columnDefinition = "TEXT")
    private String historicoTxt;
    
    @Column(name = "nosso_numero", length = 20)
    private String nossoNumero;
    
    @Column(length = 20)
    private String nsu;
    
    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private OrigemMov origem;
    
    
    public MovimentoBancario() {}
    
    public MovimentoBancario(ContaBancaria conta, LocalDateTime dataHora, BigDecimal valor, Natureza natureza, OrigemMov origem) {
        this.conta = conta;
        this.dataHora = dataHora;
        this.valor = valor;
        this.natureza = natureza;
        this.origem = origem;
    }
    
    
    public ContaBancaria getConta() {
        return conta;
    }
    
    public void setConta(ContaBancaria conta) {
        this.conta = conta;
    }
    
    public ArquivoRecebido getArquivo() {
        return arquivo;
    }
    
    public void setArquivo(ArquivoRecebido arquivo) {
        this.arquivo = arquivo;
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
}
