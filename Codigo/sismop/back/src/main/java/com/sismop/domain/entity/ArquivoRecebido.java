package com.sismop.domain.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "arquivos_recebidos")
public class ArquivoRecebido extends BaseEntity {
    
    @NotBlank
    @Column(name = "banco_origem", nullable = false, length = 10)
    private String bancoOrigem;
    
    @NotBlank
    @Column(nullable = false, length = 10)
    private String formato;
    
    @NotNull
    @Column(name = "data_referencia", nullable = false)
    private LocalDate dataReferencia;
    
    @NotBlank
    @Column(nullable = false, length = 64)
    private String hash;
    
    @NotBlank
    @Column(nullable = false, length = 500)
    private String caminho;
    
    @Column(length = 10)
    private String versao;
    
    @OneToMany(mappedBy = "arquivo", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Set<MovimentoBancario> movimentos = new HashSet<>();
    
    
    public ArquivoRecebido() {}
    
    public ArquivoRecebido(String bancoOrigem, String formato, LocalDate dataReferencia, String hash, String caminho) {
        this.bancoOrigem = bancoOrigem;
        this.formato = formato;
        this.dataReferencia = dataReferencia;
        this.hash = hash;
        this.caminho = caminho;
    }
    
    
    public String getBancoOrigem() {
        return bancoOrigem;
    }
    
    public void setBancoOrigem(String bancoOrigem) {
        this.bancoOrigem = bancoOrigem;
    }
    
    public String getFormato() {
        return formato;
    }
    
    public void setFormato(String formato) {
        this.formato = formato;
    }
    
    public LocalDate getDataReferencia() {
        return dataReferencia;
    }
    
    public void setDataReferencia(LocalDate dataReferencia) {
        this.dataReferencia = dataReferencia;
    }
    
    public String getHash() {
        return hash;
    }
    
    public void setHash(String hash) {
        this.hash = hash;
    }
    
    public String getCaminho() {
        return caminho;
    }
    
    public void setCaminho(String caminho) {
        this.caminho = caminho;
    }
    
    public String getVersao() {
        return versao;
    }
    
    public void setVersao(String versao) {
        this.versao = versao;
    }
    
    public Set<MovimentoBancario> getMovimentos() {
        return movimentos;
    }
    
    public void setMovimentos(Set<MovimentoBancario> movimentos) {
        this.movimentos = movimentos;
    }
}
