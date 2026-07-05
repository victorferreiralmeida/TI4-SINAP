package com.sismop.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class SolicitacaoAcessoRequest {
    
    @NotBlank(message = "Nome é obrigatório")
    @Size(min = 3, max = 100, message = "Nome deve ter entre 3 e 100 caracteres")
    private String nome;
    
    @NotBlank(message = "Email é obrigatório")
    @Email(message = "Email inválido")
    @Size(max = 150)
    private String email;
    
    @NotBlank(message = "Telefone é obrigatório")
    @Pattern(regexp = "^\\([0-9]{2}\\)\\s?[0-9]{4,5}-[0-9]{4}$", 
             message = "Telefone deve estar no formato (XX) XXXXX-XXXX")
    @Size(max = 20)
    private String telefone;
    
    @Size(max = 1000, message = "Observações devem ter no máximo 1000 caracteres")
    private String observacoes;
    
    
    public SolicitacaoAcessoRequest() {}
    
    public SolicitacaoAcessoRequest(String nome, String email, String telefone) {
        this.nome = nome;
        this.email = email;
        this.telefone = telefone;
    }
    
    
    public String getNome() {
        return nome;
    }
    
    public void setNome(String nome) {
        this.nome = nome;
    }
    
    public String getEmail() {
        return email;
    }
    
    public void setEmail(String email) {
        this.email = email;
    }
    
    public String getTelefone() {
        return telefone;
    }
    
    public void setTelefone(String telefone) {
        this.telefone = telefone;
    }
    
    public String getObservacoes() {
        return observacoes;
    }
    
    public void setObservacoes(String observacoes) {
        this.observacoes = observacoes;
    }
}

