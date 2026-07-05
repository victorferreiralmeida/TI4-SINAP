package com.sismop.domain.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

@Entity
@Table(name = "dias_uteis")
public class DiaUtil {
    
    @Id
    @Column(name = "dia_corrente")
    private LocalDate diaCorrente;
    
    @NotNull
    @Column(name = "dia_util_anterior", nullable = false)
    private LocalDate diaUtilAnterior;
    
    @Column(name = "dia_util_proximo")
    private LocalDate diaUtilProximo;
    
    @Column(name = "is_feriado")
    private Boolean isFeriado = false;
    
    @Column(name = "descricao_feriado", length = 200)
    private String descricaoFeriado;
    
    public DiaUtil() {}
    
    public DiaUtil(LocalDate diaCorrente, LocalDate diaUtilAnterior) {
        this.diaCorrente = diaCorrente;
        this.diaUtilAnterior = diaUtilAnterior;
    }
    
    // Getters and Setters
    public LocalDate getDiaCorrente() {
        return diaCorrente;
    }
    
    public void setDiaCorrente(LocalDate diaCorrente) {
        this.diaCorrente = diaCorrente;
    }
    
    public LocalDate getDiaUtilAnterior() {
        return diaUtilAnterior;
    }
    
    public void setDiaUtilAnterior(LocalDate diaUtilAnterior) {
        this.diaUtilAnterior = diaUtilAnterior;
    }
    
    public LocalDate getDiaUtilProximo() {
        return diaUtilProximo;
    }
    
    public void setDiaUtilProximo(LocalDate diaUtilProximo) {
        this.diaUtilProximo = diaUtilProximo;
    }
    
    public Boolean getIsFeriado() {
        return isFeriado;
    }
    
    public void setIsFeriado(Boolean isFeriado) {
        this.isFeriado = isFeriado;
    }
    
    public String getDescricaoFeriado() {
        return descricaoFeriado;
    }
    
    public void setDescricaoFeriado(String descricaoFeriado) {
        this.descricaoFeriado = descricaoFeriado;
    }
}


