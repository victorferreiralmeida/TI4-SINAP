package com.sismop.domain.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "historicos_conta_poupanca")
public class HistoricoContaPoupanca {
    
    @EmbeddedId
    private HistoricoContaPoupancaId id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("contaId")
    @JoinColumn(name = "id_conta")
    private ContaBancaria conta;
    
    @Column(precision = 15, scale = 2)
    private BigDecimal saldo;
    
    @Column(name = "rendimento_dia", precision = 15, scale = 2)
    private BigDecimal rendimentoDia;
    
    @Column
    private LocalDate aniversario;
    
    @Column(precision = 8, scale = 6)
    private BigDecimal taxa;
    
    
    public HistoricoContaPoupanca() {}
    
    public HistoricoContaPoupanca(ContaBancaria conta, LocalDate data) {
        this.conta = conta;
        this.id = new HistoricoContaPoupancaId(conta.getId(), data);
    }
    
    
    public HistoricoContaPoupancaId getId() {
        return id;
    }
    
    public void setId(HistoricoContaPoupancaId id) {
        this.id = id;
    }
    
    public ContaBancaria getConta() {
        return conta;
    }
    
    public void setConta(ContaBancaria conta) {
        this.conta = conta;
    }
    
    public BigDecimal getSaldo() {
        return saldo;
    }
    
    public void setSaldo(BigDecimal saldo) {
        this.saldo = saldo;
    }
    
    public BigDecimal getRendimentoDia() {
        return rendimentoDia;
    }
    
    public void setRendimentoDia(BigDecimal rendimentoDia) {
        this.rendimentoDia = rendimentoDia;
    }
    
    public LocalDate getAniversario() {
        return aniversario;
    }
    
    public void setAniversario(LocalDate aniversario) {
        this.aniversario = aniversario;
    }
    
    public BigDecimal getTaxa() {
        return taxa;
    }
    
    public void setTaxa(BigDecimal taxa) {
        this.taxa = taxa;
    }
}

@Embeddable
class HistoricoContaPoupancaId {
    @Column(name = "id_conta")
    private UUID contaId;
    
    @Column
    private LocalDate data;
    
    public HistoricoContaPoupancaId() {}
    
    public HistoricoContaPoupancaId(UUID contaId, LocalDate data) {
        this.contaId = contaId;
        this.data = data;
    }
    
    
    public UUID getContaId() {
        return contaId;
    }
    
    public void setContaId(UUID contaId) {
        this.contaId = contaId;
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
        if (!(o instanceof HistoricoContaPoupancaId)) return false;
        HistoricoContaPoupancaId that = (HistoricoContaPoupancaId) o;
        return contaId.equals(that.contaId) && data.equals(that.data);
    }
    
    @Override
    public int hashCode() {
        return contaId.hashCode() + data.hashCode();
    }
}
