package com.sismop.dto.response;

import com.sismop.domain.entity.SolicitacaoAcesso;
import com.sismop.domain.enums.StatusSolicitacao;

import java.time.LocalDateTime;
import java.util.UUID;

public class SolicitacaoAcessoResponse {
    
    private UUID id;
    private String nome;
    private String email;
    private String telefone;
    private StatusSolicitacao status;
    private LocalDateTime dataSolicitacao;
    private LocalDateTime dataResposta;
    private String usuarioRespostaNome;
    private String motivoRejeicao;
    private String observacoes;
    private String tokenAtivacao;
    private LocalDateTime tokenExpiracao;
    private Boolean senhaDefinida;
    
    
    public SolicitacaoAcessoResponse() {}
    
    public SolicitacaoAcessoResponse(SolicitacaoAcesso solicitacao) {
        this.id = solicitacao.getId();
        this.nome = solicitacao.getNome();
        this.email = solicitacao.getEmail();
        this.telefone = solicitacao.getTelefone();
        this.status = solicitacao.getStatus();
        this.dataSolicitacao = solicitacao.getDataSolicitacao();
        this.dataResposta = solicitacao.getDataResposta();
        this.usuarioRespostaNome = solicitacao.getUsuarioResposta() != null ? 
                solicitacao.getUsuarioResposta().getNome() : null;
        this.motivoRejeicao = solicitacao.getMotivoRejeicao();
        this.observacoes = solicitacao.getObservacoes();
        this.tokenAtivacao = solicitacao.getTokenAtivacao();
        this.tokenExpiracao = solicitacao.getTokenExpiracao();
        this.senhaDefinida = solicitacao.getSenhaDefinida();
    }
    
    
    public UUID getId() {
        return id;
    }
    
    public void setId(UUID id) {
        this.id = id;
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
    
    public StatusSolicitacao getStatus() {
        return status;
    }
    
    public void setStatus(StatusSolicitacao status) {
        this.status = status;
    }
    
    public LocalDateTime getDataSolicitacao() {
        return dataSolicitacao;
    }
    
    public void setDataSolicitacao(LocalDateTime dataSolicitacao) {
        this.dataSolicitacao = dataSolicitacao;
    }
    
    public LocalDateTime getDataResposta() {
        return dataResposta;
    }
    
    public void setDataResposta(LocalDateTime dataResposta) {
        this.dataResposta = dataResposta;
    }
    
    public String getUsuarioRespostaNome() {
        return usuarioRespostaNome;
    }
    
    public void setUsuarioRespostaNome(String usuarioRespostaNome) {
        this.usuarioRespostaNome = usuarioRespostaNome;
    }
    
    public String getMotivoRejeicao() {
        return motivoRejeicao;
    }
    
    public void setMotivoRejeicao(String motivoRejeicao) {
        this.motivoRejeicao = motivoRejeicao;
    }
    
    public String getObservacoes() {
        return observacoes;
    }
    
    public void setObservacoes(String observacoes) {
        this.observacoes = observacoes;
    }
    
    public String getTokenAtivacao() {
        return tokenAtivacao;
    }
    
    public void setTokenAtivacao(String tokenAtivacao) {
        this.tokenAtivacao = tokenAtivacao;
    }
    
    public LocalDateTime getTokenExpiracao() {
        return tokenExpiracao;
    }
    
    public void setTokenExpiracao(LocalDateTime tokenExpiracao) {
        this.tokenExpiracao = tokenExpiracao;
    }
    
    public Boolean getSenhaDefinida() {
        return senhaDefinida;
    }
    
    public void setSenhaDefinida(Boolean senhaDefinida) {
        this.senhaDefinida = senhaDefinida;
    }
}

