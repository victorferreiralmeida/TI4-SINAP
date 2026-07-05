package com.sismop.dto.response;

import java.math.BigDecimal;

public class ClienteDetalhesResponse {
    
    private ClienteResponse cliente;
    private OverviewData overview;
    
    
    public ClienteDetalhesResponse() {}
    
    public ClienteDetalhesResponse(ClienteResponse cliente, OverviewData overview) {
        this.cliente = cliente;
        this.overview = overview;
    }
    
    
    public ClienteResponse getCliente() {
        return cliente;
    }
    
    public void setCliente(ClienteResponse cliente) {
        this.cliente = cliente;
    }
    
    public OverviewData getOverview() {
        return overview;
    }
    
    public void setOverview(OverviewData overview) {
        this.overview = overview;
    }
    
    
    // Classe interna para overview
    public static class OverviewData {
        private long totalContas;
        private long contasAtivas;
        private long totalUsuarios;
        private long totalMovimentos;
        private BigDecimal saldoTotal;
        private long movimentosUltimos30Dias;
        
        public OverviewData() {}
        
        // Getters e Setters
        public long getTotalContas() {
            return totalContas;
        }
        
        public void setTotalContas(long totalContas) {
            this.totalContas = totalContas;
        }
        
        public long getContasAtivas() {
            return contasAtivas;
        }
        
        public void setContasAtivas(long contasAtivas) {
            this.contasAtivas = contasAtivas;
        }
        
        public long getTotalUsuarios() {
            return totalUsuarios;
        }
        
        public void setTotalUsuarios(long totalUsuarios) {
            this.totalUsuarios = totalUsuarios;
        }
        
        public long getTotalMovimentos() {
            return totalMovimentos;
        }
        
        public void setTotalMovimentos(long totalMovimentos) {
            this.totalMovimentos = totalMovimentos;
        }
        
        public BigDecimal getSaldoTotal() {
            return saldoTotal;
        }
        
        public void setSaldoTotal(BigDecimal saldoTotal) {
            this.saldoTotal = saldoTotal;
        }
        
        public long getMovimentosUltimos30Dias() {
            return movimentosUltimos30Dias;
        }
        
        public void setMovimentosUltimos30Dias(long movimentosUltimos30Dias) {
            this.movimentosUltimos30Dias = movimentosUltimos30Dias;
        }
    }
}

