package com.sismop.domain.entity;

import com.sismop.domain.enums.StatusCarga;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

@Entity
@Table(name = "cargas_cotas")
public class CargaCotas extends BaseEntity {
    
    @NotBlank
    @Column(name = "tipo_carga", nullable = false, length = 50)
    private String tipoCarga;
    
    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private StatusCarga status;
    
    @Column(name = "mensagem", length = 500)
    private String mensagem;
    
    @Column(name = "data_inicio")
    private LocalDateTime dataInicio;
    
    @Column(name = "data_fim")
    private LocalDateTime dataFim;
    
    @Column(name = "total_cotas_processadas")
    private Integer totalCotasProcessadas;
    
    @Column(name = "total_cotas_sucesso")
    private Integer totalCotasSucesso;
    
    @Column(name = "total_cotas_erro")
    private Integer totalCotasErro;
    
    public CargaCotas() {}
    
    public CargaCotas(String tipoCarga) {
        this.tipoCarga = tipoCarga;
        this.status = StatusCarga.EM_PROCESSAMENTO;
        this.dataInicio = LocalDateTime.now();
        this.totalCotasProcessadas = 0;
        this.totalCotasSucesso = 0;
        this.totalCotasErro = 0;
    }
    
    // Getters and Setters
    public String getTipoCarga() {
        return tipoCarga;
    }
    
    public void setTipoCarga(String tipoCarga) {
        this.tipoCarga = tipoCarga;
    }
    
    public StatusCarga getStatus() {
        return status;
    }
    
    public void setStatus(StatusCarga status) {
        this.status = status;
    }
    
    public String getMensagem() {
        return mensagem;
    }
    
    public void setMensagem(String mensagem) {
        this.mensagem = mensagem;
    }
    
    public LocalDateTime getDataInicio() {
        return dataInicio;
    }
    
    public void setDataInicio(LocalDateTime dataInicio) {
        this.dataInicio = dataInicio;
    }
    
    public LocalDateTime getDataFim() {
        return dataFim;
    }
    
    public void setDataFim(LocalDateTime dataFim) {
        this.dataFim = dataFim;
    }
    
    public Integer getTotalCotasProcessadas() {
        return totalCotasProcessadas;
    }
    
    public void setTotalCotasProcessadas(Integer totalCotasProcessadas) {
        this.totalCotasProcessadas = totalCotasProcessadas;
    }
    
    public Integer getTotalCotasSucesso() {
        return totalCotasSucesso;
    }
    
    public void setTotalCotasSucesso(Integer totalCotasSucesso) {
        this.totalCotasSucesso = totalCotasSucesso;
    }
    
    public Integer getTotalCotasErro() {
        return totalCotasErro;
    }
    
    public void setTotalCotasErro(Integer totalCotasErro) {
        this.totalCotasErro = totalCotasErro;
    }
}
