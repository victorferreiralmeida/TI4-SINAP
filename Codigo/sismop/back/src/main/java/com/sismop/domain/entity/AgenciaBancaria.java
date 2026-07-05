package com.sismop.domain.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;

import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "agencias_bancarias")
public class AgenciaBancaria extends BaseEntity {
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_banco", nullable = false)
    private Banco banco;
    
    @NotBlank
    @Column(nullable = false, length = 6)
    private String numero;
    
    @Column(length = 1)
    private String dv;
    
    @Column(columnDefinition = "TEXT")
    private String endereco;
    
    @OneToMany(mappedBy = "agencia", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Set<ContaBancaria> contas = new HashSet<>();
    
    
    public AgenciaBancaria() {}
    
    public AgenciaBancaria(Banco banco, String numero) {
        this.banco = banco;
        this.numero = numero;
    }
    
    
    public Banco getBanco() {
        return banco;
    }
    
    public void setBanco(Banco banco) {
        this.banco = banco;
    }
    
    public String getNumero() {
        return numero;
    }
    
    public void setNumero(String numero) {
        this.numero = numero;
    }
    
    public String getDv() {
        return dv;
    }
    
    public void setDv(String dv) {
        this.dv = dv;
    }
    
    public String getEndereco() {
        return endereco;
    }
    
    public void setEndereco(String endereco) {
        this.endereco = endereco;
    }
    
    public Set<ContaBancaria> getContas() {
        return contas;
    }
    
    public void setContas(Set<ContaBancaria> contas) {
        this.contas = contas;
    }
}
