package com.sismop.domain.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "historicos_conta_ativo")
public class HistoricoContaAtivo {
    
    @EmbeddedId
    private HistoricoContaAtivoId id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("contaId")
    @JoinColumn(name = "id_conta")
    private ContaBancaria conta;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("fundoId")
    @JoinColumn(name = "id_fundo")
    private FundoAtivo fundo;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_movimento_sintetico")
    private MovimentoDiarioSintetico movimentoSintetico;
    
    @Column(name = "qtd_cotas", precision = 15, scale = 6)
    private BigDecimal qtdCotas;
    
    @Column(name = "valor_aplicado", precision = 15, scale = 2)
    private BigDecimal valorAplicado;
    
    @Column(precision = 8, scale = 4)
    private BigDecimal variacao;
    
    @Column(name = "tipo_mov", length = 10)
    private String tipoMov;
    
    @Column(columnDefinition = "TEXT")
    private String observacao;
    
    
    public HistoricoContaAtivo() {}
    
    public HistoricoContaAtivo(ContaBancaria conta, FundoAtivo fundo, LocalDate data) {
        this.conta = conta;
        this.fundo = fundo;
        this.id = new HistoricoContaAtivoId(conta.getId(), fundo.getId(), data);
    }
    
    
    public HistoricoContaAtivoId getId() {
        return id;
    }
    
    public void setId(HistoricoContaAtivoId id) {
        this.id = id;
    }
    
    public ContaBancaria getConta() {
        return conta;
    }
    
    public void setConta(ContaBancaria conta) {
        this.conta = conta;
    }
    
    public FundoAtivo getFundo() {
        return fundo;
    }
    
    public void setFundo(FundoAtivo fundo) {
        this.fundo = fundo;
    }
    
    public MovimentoDiarioSintetico getMovimentoSintetico() {
        return movimentoSintetico;
    }
    
    public void setMovimentoSintetico(MovimentoDiarioSintetico movimentoSintetico) {
        this.movimentoSintetico = movimentoSintetico;
    }
    
    public BigDecimal getQtdCotas() {
        return qtdCotas;
    }
    
    public void setQtdCotas(BigDecimal qtdCotas) {
        this.qtdCotas = qtdCotas;
    }
    
    public BigDecimal getValorAplicado() {
        return valorAplicado;
    }
    
    public void setValorAplicado(BigDecimal valorAplicado) {
        this.valorAplicado = valorAplicado;
    }
    
    public BigDecimal getVariacao() {
        return variacao;
    }
    
    public void setVariacao(BigDecimal variacao) {
        this.variacao = variacao;
    }
    
    public String getTipoMov() {
        return tipoMov;
    }
    
    public void setTipoMov(String tipoMov) {
        this.tipoMov = tipoMov;
    }
    
    public String getObservacao() {
        return observacao;
    }
    
    public void setObservacao(String observacao) {
        this.observacao = observacao;
    }
}

@Embeddable
class HistoricoContaAtivoId {
    @Column(name = "id_conta")
    private UUID contaId;
    
    @Column(name = "id_fundo")
    private UUID fundoId;
    
    @Column
    private LocalDate data;
    
    public HistoricoContaAtivoId() {}
    
    public HistoricoContaAtivoId(UUID contaId, UUID fundoId, LocalDate data) {
        this.contaId = contaId;
        this.fundoId = fundoId;
        this.data = data;
    }
    
    
    public UUID getContaId() {
        return contaId;
    }
    
    public void setContaId(UUID contaId) {
        this.contaId = contaId;
    }
    
    public UUID getFundoId() {
        return fundoId;
    }
    
    public void setFundoId(UUID fundoId) {
        this.fundoId = fundoId;
    }
    
    public LocalDate getData() {
        return data;
    }
    
    public void setData(LocalDate data) {
        this.data = data;
    }
    
    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof HistoricoContaAtivoId)) return false;
        HistoricoContaAtivoId that = (HistoricoContaAtivoId) o;
        return contaId.equals(that.contaId) && fundoId.equals(that.fundoId) && data.equals(that.data);
    }
    
    @Override
    public int hashCode() {
        return contaId.hashCode() + fundoId.hashCode() + data.hashCode();
    }
}
