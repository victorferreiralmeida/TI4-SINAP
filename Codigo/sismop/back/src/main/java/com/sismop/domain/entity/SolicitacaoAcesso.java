package com.sismop.domain.entity;

import com.sismop.domain.enums.StatusSolicitacao;
import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

@Entity
@Table(name = "solicitacoes_acesso")
public class SolicitacaoAcesso extends BaseEntity {
    
    @NotBlank
    @Column(nullable = false, length = 100)
    private String nome;
    
    @Email
    @NotBlank
    @Column(nullable = false, length = 150)
    private String email;
    
    @NotBlank
    @Column(nullable = false, length = 20)
    private String telefone;
    
    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private StatusSolicitacao status;
    
    @Column(name = "data_solicitacao", nullable = false)
    private LocalDateTime dataSolicitacao;
    
    @Column(name = "data_resposta")
    private LocalDateTime dataResposta;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_usuario_resposta")
    private Usuario usuarioResposta;
    
    @Column(name = "motivo_rejeicao", length = 500)
    private String motivoRejeicao;
    
    @Column(length = 1000)
    private String observacoes;
    
    @Column(name = "token_ativacao", unique = true, length = 255)
    private String tokenAtivacao;
    
    @Column(name = "token_expiracao")
    private LocalDateTime tokenExpiracao;
    
    @Column(name = "senha_definida")
    private Boolean senhaDefinida = false;
    
    
    public SolicitacaoAcesso() {
        this.status = StatusSolicitacao.PENDENTE;
        this.dataSolicitacao = LocalDateTime.now();
    }
    
    public SolicitacaoAcesso(String nome, String email, String telefone) {
        this.nome = nome;
        this.email = email;
        this.telefone = telefone;
        this.status = StatusSolicitacao.PENDENTE;
        this.dataSolicitacao = LocalDateTime.now();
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
    
    public Usuario getUsuarioResposta() {
        return usuarioResposta;
    }
    
    public void setUsuarioResposta(Usuario usuarioResposta) {
        this.usuarioResposta = usuarioResposta;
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

