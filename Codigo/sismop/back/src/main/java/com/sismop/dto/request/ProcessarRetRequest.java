package com.sismop.dto.request;

import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public class ProcessarRetRequest {
    
    @NotNull(message = "Cliente é obrigatório")
    private UUID clienteId;
    
    @NotNull(message = "Banco é obrigatório")
    private String codigoBanco; // Código COMPE do banco (001, 104, etc)
    
    private boolean validarDescricao = false;
    
    
    public ProcessarRetRequest() {}
    
    public ProcessarRetRequest(UUID clienteId, String codigoBanco) {
        this.clienteId = clienteId;
        this.codigoBanco = codigoBanco;
    }
    
    
    public UUID getClienteId() {
        return clienteId;
    }
    
    public void setClienteId(UUID clienteId) {
        this.clienteId = clienteId;
    }
    
    public String getCodigoBanco() {
        return codigoBanco;
    }
    
    public void setCodigoBanco(String codigoBanco) {
        this.codigoBanco = codigoBanco;
    }
    
    public boolean isValidarDescricao() {
        return validarDescricao;
    }
    
    public void setValidarDescricao(boolean validarDescricao) {
        this.validarDescricao = validarDescricao;
    }
}

