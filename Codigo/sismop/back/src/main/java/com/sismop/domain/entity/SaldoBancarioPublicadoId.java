package com.sismop.domain.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

import java.io.Serializable;
import java.time.LocalDate;
import java.util.Objects;
import java.util.UUID;

@Embeddable
public class SaldoBancarioPublicadoId implements Serializable {
    
    private static final long serialVersionUID = 1L;
    
    @Column(name = "id_conta")
    private UUID contaId;
    
    @Column
    private LocalDate data;
    
    
    public SaldoBancarioPublicadoId() {}
    
    public SaldoBancarioPublicadoId(UUID contaId, LocalDate data) {
        this.contaId = contaId;
        this.data = data;
    }
    
    
    public UUID getContaId() {
        return contaId;
    }
    
    public void setContaId(UUID contaId) {
        this.contaId = contaId;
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
        if (!(o instanceof SaldoBancarioPublicadoId)) return false;
        SaldoBancarioPublicadoId that = (SaldoBancarioPublicadoId) o;
        return Objects.equals(contaId, that.contaId) && Objects.equals(data, that.data);
    }
    
    @Override
    public int hashCode() {
        return Objects.hash(contaId, data);
    }
}

