package com.sismop.dto.response;

import java.util.ArrayList;
import java.util.List;

public class ImportResultResponse {
    
    private int totalLinhas;
    private int totalImportados;
    private int totalIgnorados;
    private int totalErros;
    private List<String> mensagensErro = new ArrayList<>();
    private List<String> fundosImportados = new ArrayList<>();
    
    public ImportResultResponse() {}
    
    public void addSuccess(String fundoNome) {
        fundosImportados.add(fundoNome);
        totalImportados++;
        totalLinhas++;
    }
    
    public void addIgnored(String fundoNome, String motivo) {
        mensagensErro.add("Ignorado: " + fundoNome + " - " + motivo);
        totalIgnorados++;
        totalLinhas++;
    }
    
    public void addError(String linha, String erro) {
        mensagensErro.add("Erro na linha " + linha + ": " + erro);
        totalErros++;
        totalLinhas++;
    }
    
    // Getters and Setters
    public int getTotalLinhas() {
        return totalLinhas;
    }
    
    public void setTotalLinhas(int totalLinhas) {
        this.totalLinhas = totalLinhas;
    }
    
    public int getTotalImportados() {
        return totalImportados;
    }
    
    public void setTotalImportados(int totalImportados) {
        this.totalImportados = totalImportados;
    }
    
    public int getTotalIgnorados() {
        return totalIgnorados;
    }
    
    public void setTotalIgnorados(int totalIgnorados) {
        this.totalIgnorados = totalIgnorados;
    }
    
    public int getTotalErros() {
        return totalErros;
    }
    
    public void setTotalErros(int totalErros) {
        this.totalErros = totalErros;
    }
    
    public List<String> getMensagensErro() {
        return mensagensErro;
    }
    
    public void setMensagensErro(List<String> mensagensErro) {
        this.mensagensErro = mensagensErro;
    }
    
    public List<String> getFundosImportados() {
        return fundosImportados;
    }
    
    public void setFundosImportados(List<String> fundosImportados) {
        this.fundosImportados = fundosImportados;
    }
}

