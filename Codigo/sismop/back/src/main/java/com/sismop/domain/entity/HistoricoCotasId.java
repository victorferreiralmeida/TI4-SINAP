package com.sismop.domain.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

import java.time.LocalDate;
import java.util.UUID;

@Embeddable
public class HistoricoCotasId {
    @Column(name = "id_fundo")
    private UUID fundoId;
    
    @Column
    private LocalDate data;
    
    public HistoricoCotasId() {}
    
    public HistoricoCotasId(UUID fundoId, LocalDate data) {
        this.fundoId = fundoId;
        this.data = data;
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
    
    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof HistoricoCotasId)) return false;
        HistoricoCotasId that = (HistoricoCotasId) o;
        return fundoId.equals(that.fundoId) && data.equals(that.data);
    }
    
    @Override
    public int hashCode() {
        return fundoId.hashCode() + data.hashCode();
    }
}
