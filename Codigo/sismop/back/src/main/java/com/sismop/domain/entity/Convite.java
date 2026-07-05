package com.sismop.domain.entity;

import com.sismop.domain.enums.StatusConvite;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

@Entity
@Table(name = "convites")
public class Convite extends BaseEntity {
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_cliente", nullable = false)
    private Cliente cliente;
    
    @NotBlank
    @Column(name = "id_externo", nullable = false, length = 100)
    private String idExterno;
    
    @NotNull
    @Column(name = "data_expiracao", nullable = false)
    private LocalDateTime dataExpiracao;
    
    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private StatusConvite status;
    
    
    public Convite() {}
    
    public Convite(Cliente cliente, String idExterno, LocalDateTime dataExpiracao) {
        this.cliente = cliente;
        this.idExterno = idExterno;
        this.dataExpiracao = dataExpiracao;
        this.status = StatusConvite.PENDENTE;
    }
    
    
    public Cliente getCliente() {
        return cliente;
    }
    
    public void setCliente(Cliente cliente) {
        this.cliente = cliente;
    }
    
    public String getIdExterno() {
        return idExterno;
    }
    
    public void setIdExterno(String idExterno) {
        this.idExterno = idExterno;
    }
    
    public LocalDateTime getDataExpiracao() {
        return dataExpiracao;
    }
    
    public void setDataExpiracao(LocalDateTime dataExpiracao) {
        this.dataExpiracao = dataExpiracao;
    }
    
    public StatusConvite getStatus() {
        return status;
    }
    
    public void setStatus(StatusConvite status) {
        this.status = status;
    }
}
