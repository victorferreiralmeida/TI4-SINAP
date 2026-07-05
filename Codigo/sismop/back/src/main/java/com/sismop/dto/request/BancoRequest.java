package com.sismop.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class BancoRequest {
    
    @NotBlank(message = "ISPB é obrigatório")
    @Size(max = 8, message = "ISPB deve ter no máximo 8 caracteres")
    private String ispb;
    
    @NotBlank(message = "Código COMPE é obrigatório")
    @Size(min = 3, max = 3, message = "Código COMPE deve ter exatamente 3 caracteres")
    private String compe;
    
    @NotBlank(message = "Nome do banco é obrigatório")
    @Size(max = 100, message = "Nome deve ter no máximo 100 caracteres")
    private String nome;
    
    @Size(max = 14, message = "CNPJ deve ter no máximo 14 caracteres")
    private String cnpj;
    
    
    public BancoRequest() {}
    
    public BancoRequest(String ispb, String compe, String nome, String cnpj) {
        this.ispb = ispb;
        this.compe = compe;
        this.nome = nome;
        this.cnpj = cnpj;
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
}

