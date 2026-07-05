package com.sismop.dto.response;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

public class ProcessarRetResponse {
    
    private UUID arquivoId;
    private String nomeArquivo;
    private String bancoOrigem;
    private LocalDate dataReferencia;
    private int totalLinhasProcessadas;
    private int totalMovimentosImportados;
    private int totalSaldosImportados;
    private int totalContasProcessadas;
    private boolean sucesso;
    private String mensagem;
    private List<String> erros = new ArrayList<>();
    private List<String> avisos = new ArrayList<>();
    private LocalDateTime dataProcessamento;
    
    
    public ProcessarRetResponse() {
        this.dataProcessamento = LocalDateTime.now();
    }
    
    public ProcessarRetResponse(boolean sucesso, String mensagem) {
        this();
        this.sucesso = sucesso;
        this.mensagem = mensagem;
    }
    
    
    public UUID getArquivoId() {
        return arquivoId;
    }
    
    public void setArquivoId(UUID arquivoId) {
        this.arquivoId = arquivoId;
    }
    
    public String getNomeArquivo() {
        return nomeArquivo;
    }
    
    public void setNomeArquivo(String nomeArquivo) {
        this.nomeArquivo = nomeArquivo;
    }
    
    public String getBancoOrigem() {
        return bancoOrigem;
    }
    
    public void setBancoOrigem(String bancoOrigem) {
        this.bancoOrigem = bancoOrigem;
    }
    
    public LocalDate getDataReferencia() {
        return dataReferencia;
    }
    
    public void setDataReferencia(LocalDate dataReferencia) {
        this.dataReferencia = dataReferencia;
    }
    
    public int getTotalLinhasProcessadas() {
        return totalLinhasProcessadas;
    }
    
    public void setTotalLinhasProcessadas(int totalLinhasProcessadas) {
        this.totalLinhasProcessadas = totalLinhasProcessadas;
    }
    
    public int getTotalMovimentosImportados() {
        return totalMovimentosImportados;
    }
    
    public void setTotalMovimentosImportados(int totalMovimentosImportados) {
        this.totalMovimentosImportados = totalMovimentosImportados;
    }
    
    public int getTotalSaldosImportados() {
        return totalSaldosImportados;
    }
    
    public void setTotalSaldosImportados(int totalSaldosImportados) {
        this.totalSaldosImportados = totalSaldosImportados;
    }
    
    public int getTotalContasProcessadas() {
        return totalContasProcessadas;
    }
    
    public void setTotalContasProcessadas(int totalContasProcessadas) {
        this.totalContasProcessadas = totalContasProcessadas;
    }
    
    public boolean isSucesso() {
        return sucesso;
    }
    
    public void setSucesso(boolean sucesso) {
        this.sucesso = sucesso;
    }
    
    public String getMensagem() {
        return mensagem;
    }
    
    public void setMensagem(String mensagem) {
        this.mensagem = mensagem;
    }
    
    public List<String> getErros() {
        return erros;
    }
    
    public void setErros(List<String> erros) {
        this.erros = erros;
    }
    
    public void addErro(String erro) {
        this.erros.add(erro);
    }
    
    public List<String> getAvisos() {
        return avisos;
    }
    
    public void setAvisos(List<String> avisos) {
        this.avisos = avisos;
    }
    
    public void addAviso(String aviso) {
        this.avisos.add(aviso);
    }
    
    public LocalDateTime getDataProcessamento() {
        return dataProcessamento;
    }
    
    public void setDataProcessamento(LocalDateTime dataProcessamento) {
        this.dataProcessamento = dataProcessamento;
    }
}

