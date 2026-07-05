package com.sismop.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.hibernate.validator.constraints.br.CNPJ;

public class FundoAtivoRequest {
    
    @NotBlank(message = "CNPJ do fundo é obrigatório")
    @CNPJ(message = "Por favor, insira um CNPJ válido")
    private String cnpjFundo;
    
    @NotBlank(message = "Nome do fundo é obrigatório")
    @Size(min = 3, max = 200, message = "Nome deve ter entre 3 e 200 caracteres")
    private String nome;
    
    @Size(max = 100, message = "Administrador deve ter no máximo 100 caracteres")
    private String administrador;
    
    @Size(max = 50, message = "Classe deve ter no máximo 50 caracteres")
    private String classe;
    
    @Size(max = 500, message = "URL ANBIMA deve ter no máximo 500 caracteres")
    private String urlCotaAnbima;
    
    @Size(max = 20, message = "Código ANBIMA deve ter no máximo 20 caracteres")
    private String codigoAnbima;
    
    private Boolean isCef;
    
    public FundoAtivoRequest() {}
    
    public FundoAtivoRequest(String cnpjFundo, String nome) {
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
