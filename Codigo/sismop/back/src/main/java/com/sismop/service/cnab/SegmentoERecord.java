package com.sismop.service.cnab;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Representa um registro do Segmento E do CNAB 240 (FEBRABAN)
 * Utilizado para conciliação bancária - movimentos diários de contas
 */
public class SegmentoERecord {
    
    private String codigoBanco;           // Posição 1-3
    private String tipoRegistro;          // Posição 8 (1=Header, 3=Movimento, 5=Trailer)
    private Integer sequenciaRegistro;    // Posição 9-13
    private String codigoAgencia;         // Posição 53-57
    private String dvAgencia;             // Posição 58
    private String tipoContaCef;          // Posição 59-61 (apenas CEF: 003=CC, 013=Poupança)
    private String numeroConta;           // Posição 59-70 (BB) ou 62-70 (CEF)
    private String dvConta;               // Posição 71
    private String nomeEmpresa;           // Posição 73-102
    private LocalDate dataContabil;       // Posição 135-142 (DDMMAAAA)
    private LocalDate dataLancamento;     // Posição 143-150 (DDMMAAAA)
    private BigDecimal valorLancamento;   // Posição 151-168 (com 2 decimais implícitos)
    private String tipoLancamento;        // Posição 169 (C=Crédito, D=Débito)
    private Integer categoriaLancamento;  // Posição 170-172
    private String codigoLancamento;      // Posição 173-176 (Código histórico)
    private String descricaoLancamento;   // Posição 177-201
    private String codigoAdicional;       // Posição 206-208
    private String numeroDocumento;       // Posição 202-239
    
    // Campos adicionais para lógica de negócio
    private String codigoLancamentoExtra;
    private String descricaoLancamentoExtra;
    private boolean lancamentoAmbiguo;
    
    
    public SegmentoERecord() {}
    
    
    public String getCodigoBanco() {
        return codigoBanco;
    }
    
    public void setCodigoBanco(String codigoBanco) {
        this.codigoBanco = codigoBanco;
    }
    
    public String getTipoRegistro() {
        return tipoRegistro;
    }
    
    public void setTipoRegistro(String tipoRegistro) {
        this.tipoRegistro = tipoRegistro;
    }
    
    public Integer getSequenciaRegistro() {
        return sequenciaRegistro;
    }
    
    public void setSequenciaRegistro(Integer sequenciaRegistro) {
        this.sequenciaRegistro = sequenciaRegistro;
    }
    
    public String getCodigoAgencia() {
        return codigoAgencia;
    }
    
    public void setCodigoAgencia(String codigoAgencia) {
        this.codigoAgencia = codigoAgencia;
    }
    
    public String getDvAgencia() {
        return dvAgencia;
    }
    
    public void setDvAgencia(String dvAgencia) {
        this.dvAgencia = dvAgencia;
    }
    
    public String getTipoContaCef() {
        return tipoContaCef;
    }
    
    public void setTipoContaCef(String tipoContaCef) {
        this.tipoContaCef = tipoContaCef;
    }
    
    public String getNumeroConta() {
        return numeroConta;
    }
    
    public void setNumeroConta(String numeroConta) {
        this.numeroConta = numeroConta;
    }
    
    public String getDvConta() {
        return dvConta;
    }
    
    public void setDvConta(String dvConta) {
        this.dvConta = dvConta;
    }
    
    public String getNomeEmpresa() {
        return nomeEmpresa;
    }
    
    public void setNomeEmpresa(String nomeEmpresa) {
        this.nomeEmpresa = nomeEmpresa;
    }
    
    public LocalDate getDataContabil() {
        return dataContabil;
    }
    
    public void setDataContabil(LocalDate dataContabil) {
        this.dataContabil = dataContabil;
    }
    
    public LocalDate getDataLancamento() {
        return dataLancamento;
    }
    
    public void setDataLancamento(LocalDate dataLancamento) {
        this.dataLancamento = dataLancamento;
    }
    
    public BigDecimal getValorLancamento() {
        return valorLancamento;
    }
    
    public void setValorLancamento(BigDecimal valorLancamento) {
        this.valorLancamento = valorLancamento;
    }
    
    public String getTipoLancamento() {
        return tipoLancamento;
    }
    
    public void setTipoLancamento(String tipoLancamento) {
        this.tipoLancamento = tipoLancamento;
    }
    
    public Integer getCategoriaLancamento() {
        return categoriaLancamento;
    }
    
    public void setCategoriaLancamento(Integer categoriaLancamento) {
        this.categoriaLancamento = categoriaLancamento;
    }
    
    public String getCodigoLancamento() {
        return codigoLancamento;
    }
    
    public void setCodigoLancamento(String codigoLancamento) {
        this.codigoLancamento = codigoLancamento;
    }
    
    public String getDescricaoLancamento() {
        return descricaoLancamento;
    }
    
    public void setDescricaoLancamento(String descricaoLancamento) {
        this.descricaoLancamento = descricaoLancamento;
    }
    
    public String getCodigoAdicional() {
        return codigoAdicional;
    }
    
    public void setCodigoAdicional(String codigoAdicional) {
        this.codigoAdicional = codigoAdicional;
    }
    
    public String getNumeroDocumento() {
        return numeroDocumento;
    }
    
    public void setNumeroDocumento(String numeroDocumento) {
        this.numeroDocumento = numeroDocumento;
    }
    
    public String getCodigoLancamentoExtra() {
        return codigoLancamentoExtra;
    }
    
    public void setCodigoLancamentoExtra(String codigoLancamentoExtra) {
        this.codigoLancamentoExtra = codigoLancamentoExtra;
    }
    
    public String getDescricaoLancamentoExtra() {
        return descricaoLancamentoExtra;
    }
    
    public void setDescricaoLancamentoExtra(String descricaoLancamentoExtra) {
        this.descricaoLancamentoExtra = descricaoLancamentoExtra;
    }
    
    public boolean isLancamentoAmbiguo() {
        return lancamentoAmbiguo;
    }
    
    public void setLancamentoAmbiguo(boolean lancamentoAmbiguo) {
        this.lancamentoAmbiguo = lancamentoAmbiguo;
    }
    
    /**
     * Retorna a chave única da conta (banco-agencia-conta)
     */
    public String getChaveConta() {
        return codigoBanco + "-" + codigoAgencia + "-" + numeroConta;
    }
}

