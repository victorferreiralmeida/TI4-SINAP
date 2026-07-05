package com.sismop.domain.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

@Entity
@Table(name = "usuarios_convidados",
       uniqueConstraints = @UniqueConstraint(columnNames = "email"))
public class UsuarioConvidado extends BaseEntity {
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_cliente", nullable = false)
    private Cliente cliente;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_convite")
    private Convite convite;
    
    @Email
    @NotBlank
    @Column(nullable = false, unique = true, length = 150)
    private String email;
    
    @Column(length = 100)
    private String nome;
    
    @Column(length = 20)
    private String telefone;
    
    @NotNull
    @Column(name = "aceito", nullable = false)
    private Boolean aceito = false;
    
    @Column(name = "token_ativacao", unique = true, length = 255)
    private String tokenAtivacao;
    
    @Column(name = "token_expiracao")
    private LocalDateTime tokenExpiracao;
    
    @Column(name = "senha_definida")
    private Boolean senhaDefinida = false;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_usuario_criado")
    private Usuario usuarioCriado;
    
    
    public UsuarioConvidado() {}
    
    public UsuarioConvidado(Cliente cliente, String email) {
        this.cliente = cliente;
        this.email = email;
        this.aceito = false;
    }
    
    public UsuarioConvidado(Cliente cliente, Convite convite, String email) {
        this.cliente = cliente;
        this.convite = convite;
        this.email = email;
        this.aceito = false;
    }
    
    
    public Cliente getCliente() {
        return cliente;
    }
    
    public void setCliente(Cliente cliente) {
        this.cliente = cliente;
    }
    
    public Convite getConvite() {
        return convite;
    }
    
    public void setConvite(Convite convite) {
        this.convite = convite;
    }
    
    public String getEmail() {
        return email;
    }
    
    public void setEmail(String email) {
        this.email = email;
    }
    
    public String getNome() {
        return nome;
    }
    
    public void setNome(String nome) {
        this.nome = nome;
    }
    
    public String getTelefone() {
        return telefone;
    }
    
    public void setTelefone(String telefone) {
        this.telefone = telefone;
    }
    
    public Boolean getAceito() {
        return aceito;
    }
    
    public void setAceito(Boolean aceito) {
        this.aceito = aceito;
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
    
    public Usuario getUsuarioCriado() {
        return usuarioCriado;
    }
    
    public void setUsuarioCriado(Usuario usuarioCriado) {
        this.usuarioCriado = usuarioCriado;
    }
}

