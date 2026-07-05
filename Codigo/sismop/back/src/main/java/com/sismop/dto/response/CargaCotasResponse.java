package com.sismop.dto.response;

import com.sismop.domain.entity.CargaCotas;
import com.sismop.domain.enums.StatusCarga;

import java.time.LocalDateTime;
import java.util.UUID;

public class CargaCotasResponse {
    
    private UUID id;
    private String tipoCarga;
    private StatusCarga status;
    private String mensagem;
    private LocalDateTime dataInicio;
    private LocalDateTime dataFim;
    private Integer totalCotasProcessadas;
    private Integer totalCotasSucesso;
    private Integer totalCotasErro;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    public CargaCotasResponse() {}
    
    public CargaCotasResponse(CargaCotas cargaCotas) {
        this.id = cargaCotas.getId();
        this.tipoCarga = cargaCotas.getTipoCarga();
        this.status = cargaCotas.getStatus();
        this.mensagem = cargaCotas.getMensagem();
        this.dataInicio = cargaCotas.getDataInicio();
        this.dataFim = cargaCotas.getDataFim();
        this.totalCotasProcessadas = cargaCotas.getTotalCotasProcessadas();
        this.totalCotasSucesso = cargaCotas.getTotalCotasSucesso();
        this.totalCotasErro = cargaCotas.getTotalCotasErro();
        this.createdAt = cargaCotas.getCreatedAt();
        this.updatedAt = cargaCotas.getUpdatedAt();
    }
    
    // Getters
    public UUID getId() {
        return id;
    }
    
    public String getTipoCarga() {
        return tipoCarga;
    }
    
    public StatusCarga getStatus() {
        return status;
    }
    
    public String getMensagem() {
        return mensagem;
    }
    
    public LocalDateTime getDataInicio() {
        return dataInicio;
    }
    
    public LocalDateTime getDataFim() {
        return dataFim;
    }
    
    public Integer getTotalCotasProcessadas() {
        return totalCotasProcessadas;
    }
    
    public Integer getTotalCotasSucesso() {
        return totalCotasSucesso;
    }
    
    public Integer getTotalCotasErro() {
        return totalCotasErro;
    }
    
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
    
    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}
