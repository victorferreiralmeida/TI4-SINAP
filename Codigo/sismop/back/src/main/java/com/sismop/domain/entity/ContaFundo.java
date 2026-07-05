package com.sismop.domain.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "conta_fundos")
public class ContaFundo {
    
    @EmbeddedId
    private ContaFundoId id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("contaId")
    @JoinColumn(name = "id_conta")
    private ContaBancaria conta;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("fundoId")
    @JoinColumn(name = "id_fundo")
    private FundoAtivo fundo;
    
    @Column(name = "data_inicio")
    private LocalDate dataInicio;
    
    @Column(name = "data_fim")
    private LocalDate dataFim;
    
    @Column(length = 20)
    private String situacao;
    
    
    public ContaFundo() {}
    
    public ContaFundo(ContaBancaria conta, FundoAtivo fundo) {
        this.conta = conta;
        this.fundo = fundo;
        this.id = new ContaFundoId(conta.getId(), fundo.getId());
    }
    
    
    public ContaFundoId getId() {
        return id;
    }
    
    public void setId(ContaFundoId id) {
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
    
    public LocalDate getDataInicio() {
        return dataInicio;
    }
    
    public void setDataInicio(LocalDate dataInicio) {
        this.dataInicio = dataInicio;
    }
    
    public LocalDate getDataFim() {
        return dataFim;
    }
    
    public void setDataFim(LocalDate dataFim) {
        this.dataFim = dataFim;
    }
    
    public String getSituacao() {
        return situacao;
    }
    
    public void setSituacao(String situacao) {
        this.situacao = situacao;
    }
}

@Embeddable
class ContaFundoId {
    @Column(name = "id_conta")
    private UUID contaId;
    
    @Column(name = "id_fundo")
    private UUID fundoId;
    
    public ContaFundoId() {}
    
    public ContaFundoId(UUID contaId, UUID fundoId) {
        this.contaId = contaId;
        this.fundoId = fundoId;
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
    
    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof ContaFundoId)) return false;
        ContaFundoId that = (ContaFundoId) o;
        return contaId.equals(that.contaId) && fundoId.equals(that.fundoId);
    }
    
    @Override
    public int hashCode() {
        return contaId.hashCode() + fundoId.hashCode();
    }
}
