package com.sismop.domain.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import org.hibernate.validator.constraints.br.CNPJ;

import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "fundos_ativos",
       uniqueConstraints = @UniqueConstraint(columnNames = "cnpj_fundo"))
public class FundoAtivo extends BaseEntity {
    
    @CNPJ
    @NotBlank
    @Column(name = "cnpj_fundo", nullable = false, unique = true, length = 14)
    private String cnpjFundo;
    
    @NotBlank
    @Column(nullable = false, length = 200)
    private String nome;
    
    @Column(length = 100)
    private String administrador;
    
    @Column(length = 50)
    private String classe;
    
    @Column(name = "url_cota_anbima", length = 500)
    private String urlCotaAnbima;
    
    @Column(name = "codigo_anbima", length = 20)
    private String codigoAnbima;
    
    @Column(name = "is_cef")
    private Boolean isCef = false;
    
    @OneToMany(mappedBy = "fundo", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Set<HistoricoCotas> historicosCotas = new HashSet<>();
    
    @OneToMany(mappedBy = "fundo", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Set<ContaFundo> contaFundos = new HashSet<>();
    
    
    public FundoAtivo() {}
    
    public FundoAtivo(String cnpjFundo, String nome) {
        this.cnpjFundo = cnpjFundo;
        this.nome = nome;
    }
    
    
    public String getCnpjFundo() {
        return cnpjFundo;
    }
    
    public void setCnpjFundo(String cnpjFundo) {
        this.cnpjFundo = cnpjFundo;
    }
    
    public String getNome() {
        return nome;
    }
    
    public void setNome(String nome) {
        this.nome = nome;
    }
    
    public String getAdministrador() {
        return administrador;
    }
    
    public void setAdministrador(String administrador) {
        this.administrador = administrador;
    }
    
    public String getClasse() {
        return classe;
    }
    
    public void setClasse(String classe) {
        this.classe = classe;
    }
    
    public Set<HistoricoCotas> getHistoricosCotas() {
        return historicosCotas;
    }
    
    public void setHistoricosCotas(Set<HistoricoCotas> historicosCotas) {
        this.historicosCotas = historicosCotas;
    }
    
    public Set<ContaFundo> getContaFundos() {
        return contaFundos;
    }
    
    public void setContaFundos(Set<ContaFundo> contaFundos) {
        this.contaFundos = contaFundos;
    }
    
    public String getUrlCotaAnbima() {
        return urlCotaAnbima;
    }
    
    public void setUrlCotaAnbima(String urlCotaAnbima) {
        this.urlCotaAnbima = urlCotaAnbima;
    }
    
    public String getCodigoAnbima() {
        return codigoAnbima;
    }
    
    public void setCodigoAnbima(String codigoAnbima) {
        this.codigoAnbima = codigoAnbima;
    }
    
    public Boolean getIsCef() {
        return isCef;
    }
    
    public void setIsCef(Boolean isCef) {
        this.isCef = isCef;
    }
}
