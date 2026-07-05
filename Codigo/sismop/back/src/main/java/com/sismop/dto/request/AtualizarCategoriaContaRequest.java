package com.sismop.dto.request;

import com.sismop.domain.enums.CategoriaConta;
import jakarta.validation.constraints.NotNull;

public class AtualizarCategoriaContaRequest {
    
    @NotNull(message = "Categoria é obrigatória")
    private CategoriaConta categoria;
    
    
    public AtualizarCategoriaContaRequest() {}
    
    public AtualizarCategoriaContaRequest(CategoriaConta categoria) {
        this.categoria = categoria;
    }
    
    
    public CategoriaConta getCategoria() {
        return categoria;
    }
    
    public void setCategoria(CategoriaConta categoria) {
        this.categoria = categoria;
    }
}

