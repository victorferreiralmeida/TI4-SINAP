package com.sismop.domain.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;

import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "bancos",
       uniqueConstraints = {
           @UniqueConstraint(columnNames = "ispb"),
           @UniqueConstraint(columnNames = "compe")
       })
public class Banco extends BaseEntity {
    
    @NotBlank
    @Column(nullable = false, unique = true, length = 8)
    private String ispb;
    
    @NotBlank
    @Column(nullable = false, unique = true, length = 3)
    private String compe;
    
    @NotBlank
    @Column(nullable = false, length = 100)
    private String nome;
    
    @Column(length = 14)
    private String cnpj;
    
    @OneToMany(mappedBy = "banco", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Set<AgenciaBancaria> agencias = new HashSet<>();
    
    @OneToMany(mappedBy = "banco", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Set<ContaBancaria> contas = new HashSet<>();
    
    
    public Banco() {}
    
    public Banco(String ispb, String compe, String nome) {
        this.ispb = ispb;
        this.compe = compe;
        this.nome = nome;
    }
    
    
    public String getIspb() {
        return ispb;
    }
    
    public void setIspb(String ispb) {
        this.ispb = ispb;
    }
    
    public String getCompe() {
        return compe;
    }
    
    public void setCompe(String compe) {
        this.compe = compe;
    }
    
    public String getNome() {
        return nome;
    }
    
    public void setNome(String nome) {
        this.nome = nome;
    }
    
    public String getCnpj() {
        return cnpj;
    }
    
    public void setCnpj(String cnpj) {
        this.cnpj = cnpj;
    }
    
    public Set<AgenciaBancaria> getAgencias() {
        return agencias;
    }
    
    public void setAgencias(Set<AgenciaBancaria> agencias) {
        this.agencias = agencias;
    }
    
    public Set<ContaBancaria> getContas() {
        return contas;
    }
    
    public void setContas(Set<ContaBancaria> contas) {
        this.contas = contas;
    }
}
