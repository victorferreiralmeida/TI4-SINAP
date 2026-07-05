package com.sismop.domain.entity;

import com.sismop.domain.enums.StatusUsuario;
import com.sismop.domain.enums.TipoUsuario;
import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "usuarios", 
       uniqueConstraints = @UniqueConstraint(columnNames = "email"))
public class Usuario extends BaseEntity {
    
    @NotBlank
    @Column(nullable = false, length = 100)
    private String nome;
    
    @Email
    @NotBlank
    @Column(nullable = false, unique = true, length = 150)
    private String email;
    
    @NotBlank
    @Column(name = "senha_hash", nullable = false)
    private String senhaHash;
    
    @Column(length = 20)
    private String telefone;
    
    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private TipoUsuario tipo;
    
    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private StatusUsuario status;
    
    @OneToMany(mappedBy = "usuario", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Set<ClienteUsuario> clienteUsuarios = new HashSet<>();
    
    
    public Usuario() {}
    
    public Usuario(String nome, String email, String senhaHash, TipoUsuario tipo) {
        this.nome = nome;
        this.email = email;
        this.senhaHash = senhaHash;
        this.tipo = tipo;
        this.status = StatusUsuario.ATIVO;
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
    
    public String getSenhaHash() {
        return senhaHash;
    }
    
    public void setSenhaHash(String senhaHash) {
        this.senhaHash = senhaHash;
    }
    
    public String getTelefone() {
        return telefone;
    }
    
    public void setTelefone(String telefone) {
        this.telefone = telefone;
    }
    
    public TipoUsuario getTipo() {
        return tipo;
    }
    
    public void setTipo(TipoUsuario tipo) {
        this.tipo = tipo;
    }
    
    public StatusUsuario getStatus() {
        return status;
    }
    
    public void setStatus(StatusUsuario status) {
        this.status = status;
    }
    
    public Set<ClienteUsuario> getClienteUsuarios() {
        return clienteUsuarios;
    }
    
    public void setClienteUsuarios(Set<ClienteUsuario> clienteUsuarios) {
        this.clienteUsuarios = clienteUsuarios;
    }
}
