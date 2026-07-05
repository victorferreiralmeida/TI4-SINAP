package com.sismop.domain.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "conta_projetos")
public class ContaProjeto {
    
    @EmbeddedId
    private ContaProjetoId id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("contaId")
    @JoinColumn(name = "id_conta")
    private ContaBancaria conta;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("projetoId")
    @JoinColumn(name = "id_projeto")
    private Projeto projeto;
    
    @NotNull
    @Column(name = "data_vinculo", nullable = false)
    private LocalDate dataVinculo;
    
    @Column(columnDefinition = "TEXT")
    private String observacao;
    
    
    public ContaProjeto() {}
    
    public ContaProjeto(ContaBancaria conta, Projeto projeto, LocalDate dataVinculo) {
        this.conta = conta;
        this.projeto = projeto;
        this.dataVinculo = dataVinculo;
        this.id = new ContaProjetoId(conta.getId(), projeto.getId());
    }
    
    
    public ContaProjetoId getId() {
        return id;
    }
    
    public void setId(ContaProjetoId id) {
        this.id = id;
    }
    
    public ContaBancaria getConta() {
        return conta;
    }
    
    public void setConta(ContaBancaria conta) {
        this.conta = conta;
    }
    
    public Projeto getProjeto() {
        return projeto;
    }
    
    public void setProjeto(Projeto projeto) {
        this.projeto = projeto;
    }
    
    public LocalDate getDataVinculo() {
        return dataVinculo;
    }
    
    public void setDataVinculo(LocalDate dataVinculo) {
        this.dataVinculo = dataVinculo;
    }
    
    public String getObservacao() {
        return observacao;
    }
    
    public void setObservacao(String observacao) {
        this.observacao = observacao;
    }
}

@Embeddable
class ContaProjetoId {
    @Column(name = "id_conta")
    private UUID contaId;
    
    @Column(name = "id_projeto")
    private UUID projetoId;
    
    public ContaProjetoId() {}
    
    public ContaProjetoId(UUID contaId, UUID projetoId) {
        this.contaId = contaId;
        this.projetoId = projetoId;
    }
    
    
    public UUID getContaId() {
        return contaId;
    }
    
    public void setContaId(UUID contaId) {
        this.contaId = contaId;
    }
    
    public UUID getProjetoId() {
        return projetoId;
    }
    
    public void setProjetoId(UUID projetoId) {
        this.projetoId = projetoId;
    }
    
    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof ContaProjetoId)) return false;
        ContaProjetoId that = (ContaProjetoId) o;
        return contaId.equals(that.contaId) && projetoId.equals(that.projetoId);
    }
    
    @Override
    public int hashCode() {
        return contaId.hashCode() + projetoId.hashCode();
    }
}
