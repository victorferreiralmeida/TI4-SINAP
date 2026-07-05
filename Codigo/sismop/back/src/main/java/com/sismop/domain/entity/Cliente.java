package com.sismop.domain.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import org.hibernate.validator.constraints.br.CNPJ;

import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "clientes",
       uniqueConstraints = @UniqueConstraint(columnNames = "cnpj"))
public class Cliente extends BaseEntity {
    
    @NotBlank
    @Column(name = "razao_social", nullable = false, length = 200)
    private String razaoSocial;
    
    @NotBlank
    @Column(nullable = false, unique = true, length = 14)
    private String cnpj;
    
    @Column(name = "inscricao_estadual", length = 20)
    private String inscricaoEstadual;
    
    @Column(columnDefinition = "TEXT")
    private String endereco;
    
    @OneToMany(mappedBy = "cliente", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Set<Projeto> projetos = new HashSet<>();
    
    @OneToMany(mappedBy = "cliente", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Set<ClienteUsuario> clienteUsuarios = new HashSet<>();
    
    @OneToMany(mappedBy = "cliente", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Set<Convite> convites = new HashSet<>();
    
    @OneToMany(mappedBy = "cliente", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Set<ContaBancaria> contasBancarias = new HashSet<>();
    
    @OneToMany(mappedBy = "cliente", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Set<UsuarioConvidado> usuariosConvidados = new HashSet<>();
    
    
    public Cliente() {}
    
    public Cliente(String razaoSocial, String cnpj) {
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
    
    public Set<Projeto> getProjetos() {
        return projetos;
    }
    
    public void setProjetos(Set<Projeto> projetos) {
        this.projetos = projetos;
    }
    
    public Set<ClienteUsuario> getClienteUsuarios() {
        return clienteUsuarios;
    }
    
    public void setClienteUsuarios(Set<ClienteUsuario> clienteUsuarios) {
        this.clienteUsuarios = clienteUsuarios;
    }
    
    public Set<Convite> getConvites() {
        return convites;
    }
    
    public void setConvites(Set<Convite> convites) {
        this.convites = convites;
    }
    
    public Set<ContaBancaria> getContasBancarias() {
        return contasBancarias;
    }
    
    public void setContasBancarias(Set<ContaBancaria> contasBancarias) {
        this.contasBancarias = contasBancarias;
    }
    
    public Set<UsuarioConvidado> getUsuariosConvidados() {
        return usuariosConvidados;
    }
    
    public void setUsuariosConvidados(Set<UsuarioConvidado> usuariosConvidados) {
        this.usuariosConvidados = usuariosConvidados;
    }
}
