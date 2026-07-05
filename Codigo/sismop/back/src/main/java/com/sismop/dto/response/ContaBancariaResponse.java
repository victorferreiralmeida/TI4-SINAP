package com.sismop.dto.response;

import com.sismop.domain.entity.ContaBancaria;
import com.sismop.domain.enums.CategoriaConta;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

public class ContaBancariaResponse {
    
    private UUID id;
    private String numero;
    private String dv;
    private String tipo;
    private String moeda;
    private Boolean ativa;
    private BigDecimal saldo;
    private CategoriaConta categoria;
    private String categoriaDescricao;
    
    // Dados do banco
    private UUID bancoId;
    private String bancoNome;
    private String bancoCompe;
    
    // Dados da agência
    private UUID agenciaId;
    private String agenciaNumero;
    private String agenciaDv;
    
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    
    public ContaBancariaResponse() {}
    
    public ContaBancariaResponse(ContaBancaria conta) {
        this.id = conta.getId();
        this.numero = conta.getNumero();
        this.dv = conta.getDv();
        this.tipo = conta.getTipo();
        this.moeda = conta.getMoeda();
        this.ativa = conta.getAtiva();
        this.createdAt = conta.getCreatedAt();
        this.updatedAt = conta.getUpdatedAt();
        
        // Calcular categoria
        this.categoria = conta.getCategoria();
        this.categoriaDescricao = this.categoria != null ? this.categoria.getDescricao() : null;
        
        if (conta.getBanco() != null) {
            this.bancoId = conta.getBanco().getId();
            this.bancoNome = conta.getBanco().getNome();
            this.bancoCompe = conta.getBanco().getCompe();
        }
        
        if (conta.getAgencia() != null) {
            this.agenciaId = conta.getAgencia().getId();
            this.agenciaNumero = conta.getAgencia().getNumero();
            this.agenciaDv = conta.getAgencia().getDv();
        }
    }
    
    
    // Getters e Setters
    public UUID getId() {
        return id;
    }
    
    public void setId(UUID id) {
        this.id = id;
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
    
    public String getTipo() {
        return tipo;
    }
    
    public void setTipo(String tipo) {
        this.tipo = tipo;
    }
    
    public String getMoeda() {
        return moeda;
    }
    
    public void setMoeda(String moeda) {
        this.moeda = moeda;
    }
    
    public Boolean getAtiva() {
        return ativa;
    }
    
    public void setAtiva(Boolean ativa) {
        this.ativa = ativa;
    }
    
    public UUID getBancoId() {
        return bancoId;
    }
    
    public void setBancoId(UUID bancoId) {
        this.bancoId = bancoId;
    }
    
    public String getBancoNome() {
        return bancoNome;
    }
    
    public void setBancoNome(String bancoNome) {
        this.bancoNome = bancoNome;
    }
    
    public String getBancoCompe() {
        return bancoCompe;
    }
    
    public void setBancoCompe(String bancoCompe) {
        this.bancoCompe = bancoCompe;
    }
    
    public UUID getAgenciaId() {
        return agenciaId;
    }
    
    public void setAgenciaId(UUID agenciaId) {
        this.agenciaId = agenciaId;
    }
    
    public String getAgenciaNumero() {
        return agenciaNumero;
    }
    
    public void setAgenciaNumero(String agenciaNumero) {
        this.agenciaNumero = agenciaNumero;
    }
    
    public String getAgenciaDv() {
        return agenciaDv;
    }
    
    public void setAgenciaDv(String agenciaDv) {
        this.agenciaDv = agenciaDv;
    }
    
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
    
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
    
    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
    
    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
    
    public BigDecimal getSaldo() {
        return saldo;
    }
    
    public void setSaldo(BigDecimal saldo) {
        this.saldo = saldo;
    }
    
    public CategoriaConta getCategoria() {
        return categoria;
    }
    
    public void setCategoria(CategoriaConta categoria) {
        this.categoria = categoria;
        this.categoriaDescricao = categoria != null ? categoria.getDescricao() : null;
    }
    
    public String getCategoriaDescricao() {
        return categoriaDescricao;
    }
    
    public void setCategoriaDescricao(String categoriaDescricao) {
        this.categoriaDescricao = categoriaDescricao;
    }
}

