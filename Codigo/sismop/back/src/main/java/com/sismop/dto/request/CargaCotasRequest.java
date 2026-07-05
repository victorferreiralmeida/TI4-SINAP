package com.sismop.dto.request;

import jakarta.validation.constraints.NotBlank;

public class CargaCotasRequest {
    
    @NotBlank(message = "Tipo de carga é obrigatório")
    private String tipoCarga;
    
    public CargaCotasRequest() {}
    
    public CargaCotasRequest(String tipoCarga) {
        this.tipoCarga = tipoCarga;
    }
    
    public String getTipoCarga() {
        return tipoCarga;
    }
    
    public void setTipoCarga(String tipoCarga) {
        this.tipoCarga = tipoCarga;
    }
}
