package com.sismop.dto.response;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public class DashboardResponse {
    
    private Metricas metricas;
    private List<AlocacaoPorTipo> alocacaoPorTipo;
    private List<AlocacaoPorCustodiante> alocacaoPorCustodiante;
    private List<DadoHistorico> evolucaoHistorica;
    private LocalDate dataAtualizacao;
    private String statusIntegridade;
    
    public DashboardResponse() {}
    
    // Getters e Setters
    public Metricas getMetricas() {
        return metricas;
    }
    
    public void setMetricas(Metricas metricas) {
        this.metricas = metricas;
    }
    
    public List<AlocacaoPorTipo> getAlocacaoPorTipo() {
        return alocacaoPorTipo;
    }
    
    public void setAlocacaoPorTipo(List<AlocacaoPorTipo> alocacaoPorTipo) {
        this.alocacaoPorTipo = alocacaoPorTipo;
    }
    
    public List<AlocacaoPorCustodiante> getAlocacaoPorCustodiante() {
        return alocacaoPorCustodiante;
    }
    
    public void setAlocacaoPorCustodiante(List<AlocacaoPorCustodiante> alocacaoPorCustodiante) {
        this.alocacaoPorCustodiante = alocacaoPorCustodiante;
    }
    
    public List<DadoHistorico> getEvolucaoHistorica() {
        return evolucaoHistorica;
    }
    
    public void setEvolucaoHistorica(List<DadoHistorico> evolucaoHistorica) {
        this.evolucaoHistorica = evolucaoHistorica;
    }
    
    public LocalDate getDataAtualizacao() {
        return dataAtualizacao;
    }
    
    public void setDataAtualizacao(LocalDate dataAtualizacao) {
        this.dataAtualizacao = dataAtualizacao;
    }
    
    public String getStatusIntegridade() {
        return statusIntegridade;
    }
    
    public void setStatusIntegridade(String statusIntegridade) {
        this.statusIntegridade = statusIntegridade;
    }
    
    // Classes internas
    public static class Metricas {
        private BigDecimal plTotal;
        private BigDecimal fundos;
        private BigDecimal poupanca;
        private BigDecimal outros;
        private BigDecimal contaCorrente;
        
        public Metricas() {}
        
        // Getters e Setters
        public BigDecimal getPlTotal() {
            return plTotal;
        }
        
        public void setPlTotal(BigDecimal plTotal) {
            this.plTotal = plTotal;
        }
        
        public BigDecimal getFundos() {
            return fundos;
        }
        
        public void setFundos(BigDecimal fundos) {
            this.fundos = fundos;
        }
        
        public BigDecimal getPoupanca() {
            return poupanca;
        }
        
        public void setPoupanca(BigDecimal poupanca) {
            this.poupanca = poupanca;
        }
        
        public BigDecimal getOutros() {
            return outros;
        }
        
        public void setOutros(BigDecimal outros) {
            this.outros = outros;
        }
        
        public BigDecimal getContaCorrente() {
            return contaCorrente;
        }
        
        public void setContaCorrente(BigDecimal contaCorrente) {
            this.contaCorrente = contaCorrente;
        }
    }
    
    public static class AlocacaoPorTipo {
        private String nome;
        private BigDecimal valor;
        private Double percentual;
        private String color;
        
        public AlocacaoPorTipo() {}
        
        public AlocacaoPorTipo(String nome, BigDecimal valor, Double percentual, String color) {
            this.nome = nome;
            this.valor = valor;
            this.percentual = percentual;
            this.color = color;
        }
        
        // Getters e Setters
        public String getNome() {
            return nome;
        }
        
        public void setNome(String nome) {
            this.nome = nome;
        }
        
        public BigDecimal getValor() {
            return valor;
        }
        
        public void setValor(BigDecimal valor) {
            this.valor = valor;
        }
        
        public Double getPercentual() {
            return percentual;
        }
        
        public void setPercentual(Double percentual) {
            this.percentual = percentual;
        }
        
        public String getColor() {
            return color;
        }
        
        public void setColor(String color) {
            this.color = color;
        }
    }
    
    public static class AlocacaoPorCustodiante {
        private String nome;
        private BigDecimal valor;
        private Double percentual;
        private String color;
        
        public AlocacaoPorCustodiante() {}
        
        public AlocacaoPorCustodiante(String nome, BigDecimal valor, Double percentual, String color) {
            this.nome = nome;
            this.valor = valor;
            this.percentual = percentual;
            this.color = color;
        }
        
        // Getters e Setters
        public String getNome() {
            return nome;
        }
        
        public void setNome(String nome) {
            this.nome = nome;
        }
        
        public BigDecimal getValor() {
            return valor;
        }
        
        public void setValor(BigDecimal valor) {
            this.valor = valor;
        }
        
        public Double getPercentual() {
            return percentual;
        }
        
        public void setPercentual(Double percentual) {
            this.percentual = percentual;
        }
        
        public String getColor() {
            return color;
        }
        
        public void setColor(String color) {
            this.color = color;
        }
    }
    
    public static class DadoHistorico {
        private String periodo;
        private BigDecimal valor;
        
        public DadoHistorico() {}
        
        public DadoHistorico(String periodo, BigDecimal valor) {
            this.periodo = periodo;
            this.valor = valor;
        }
        
        // Getters e Setters
        public String getPeriodo() {
            return periodo;
        }
        
        public void setPeriodo(String periodo) {
            this.periodo = periodo;
        }
        
        public BigDecimal getValor() {
            return valor;
        }
        
        public void setValor(BigDecimal valor) {
            this.valor = valor;
        }
    }
}

