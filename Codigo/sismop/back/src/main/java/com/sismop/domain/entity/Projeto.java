package com.sismop.domain.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

@Entity
@Table(name = "projetos")
public class Projeto extends BaseEntity {
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_cliente", nullable = false)
    private Cliente cliente;
    
    @NotBlank
    @Column(nullable = false, length = 200)
    private String nome;
    
    @Column(columnDefinition = "TEXT")
    private String objetivo;
    
    @Column(length = 50)
    private String situacao;
    
    @Column(name = "data_inicio")
    private LocalDate dataInicio;
    
    @Column(name = "data_fim")
    private LocalDate dataFim;
    
    @Column(name = "id_coordenador", columnDefinition = "uuid")
    private UUID idCoordenador;
    
    @OneToMany(mappedBy = "projeto", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Set<ContaProjeto> contaProjetos = new HashSet<>();
    
    
    public Projeto() {}
    
    public Projeto(Cliente cliente, String nome, String objetivo) {
        this.cliente = cliente;
        this.nome = nome;
        this.objetivo = objetivo;
    }
    
    
    public Cliente getCliente() {
        return cliente;
    }
    
    public void setCliente(Cliente cliente) {
        this.cliente = cliente;
    }
    
    public String getNome() {
        return nome;
    }
    
    public void setNome(String nome) {
        this.nome = nome;
    }
    
    public String getObjetivo() {
        return objetivo;
    }
    
    public void setObjetivo(String objetivo) {
        this.objetivo = objetivo;
    }
    
    public String getSituacao() {
        return situacao;
    }
    
    public void setSituacao(String situacao) {
        this.situacao = situacao;
    }
    
    public LocalDate getDataInicio() {
        return dataInicio;
    }
    
    public void setDataInicio(LocalDate dataInicio) {
        this.dataInicio = dataInicio;
    }
    
    public LocalDate getDataFim() {
        return dataFim;
    }
    
    public void setDataFim(LocalDate dataFim) {
        this.dataFim = dataFim;
    }
    
    public UUID getIdCoordenador() {
        return idCoordenador;
    }
    
    public void setIdCoordenador(UUID idCoordenador) {
        this.idCoordenador = idCoordenador;
    }
    
    public Set<ContaProjeto> getContaProjetos() {
        return contaProjetos;
    }
    
    public void setContaProjetos(Set<ContaProjeto> contaProjetos) {
        this.contaProjetos = contaProjetos;
    }
}
