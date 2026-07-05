package com.sismop.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public class HistoricoCotasRequest {
    
    @NotNull(message = "ID do fundo é obrigatório")
    private UUID fundoId;
    
    @NotNull(message = "Data é obrigatória")
    private LocalDate data;
    
    @NotNull(message = "Valor da cota é obrigatório")
    @DecimalMin(value = "0.0", inclusive = false, message = "Valor da cota deve ser maior que zero")
    private BigDecimal valorCota;
    
    @Size(max = 50, message = "Fonte deve ter no máximo 50 caracteres")
    private String fonte;
    
    @Size(max = 50, message = "Obtenção deve ter no máximo 50 caracteres")
    private String obtencao;
    
    public HistoricoCotasRequest() {}
    
    public HistoricoCotasRequest(UUID fundoId, LocalDate data, BigDecimal valorCota) {
        this.fundoId = fundoId;
        this.data = data;
        this.valorCota = valorCota;
    }
    
    public UUID getFundoId() {
        return fundoId;
    }
    
    public void setFundoId(UUID fundoId) {
        this.fundoId = fundoId;
    }
    
    public LocalDate getData() {
        return data;
    }
    
    public void setData(LocalDate data) {
        this.data = data;
    }
    
    public BigDecimal getValorCota() {
        return valorCota;
    }
    
    public void setValorCota(BigDecimal valorCota) {
        this.valorCota = valorCota;
    }
    
    public String getFonte() {
        return fonte;
    }
    
    public void setFonte(String fonte) {
        this.fonte = fonte;
    }
    
    public String getObtencao() {
        return obtencao;
    }
    
    public void setObtencao(String obtencao) {
        this.obtencao = obtencao;
    }
}
