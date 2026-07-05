package com.sismop.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.hibernate.validator.constraints.br.CNPJ;

public class ClienteRequest {
    
    @NotBlank
    @Size(min = 3, max = 200)
    private String razaoSocial;
    
    @NotBlank(message = "CNPJ é obrigatório")
    @CNPJ(message = "Por favor, insira um CNPJ válido")
    private String cnpj;
    
    @Size(max = 20)
    private String inscricaoEstadual;
    
    @Size(max = 500)
    private String endereco;
    
    public ClienteRequest() {}
    
    public ClienteRequest(String razaoSocial, String cnpj) {
        this.razaoSocial = razaoSocial;
        this.cnpj = cnpj;
    }
    
    public String getRazaoSocial() {
        return razaoSocial;
    }
    
    public void setRazaoSocial(String razaoSocial) {
        this.razaoSocial = razaoSocial;
    }
    
    public String getCnpj() {
        return cnpj;
    }
    
    public void setCnpj(String cnpj) {
        this.cnpj = cnpj;
    }
    
    public String getInscricaoEstadual() {
        return inscricaoEstadual;
    }
    
    public void setInscricaoEstadual(String inscricaoEstadual) {
        this.inscricaoEstadual = inscricaoEstadual;
    }
    
    public String getEndereco() {
        return endereco;
    }
    
    public void setEndereco(String endereco) {
        this.endereco = endereco;
    }
}
