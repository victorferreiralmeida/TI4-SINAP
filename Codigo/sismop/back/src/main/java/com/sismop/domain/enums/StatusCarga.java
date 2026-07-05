package com.sismop.domain.enums;

public enum StatusCarga {
    EM_PROCESSAMENTO("Em Processamento"),
    SUCESSO("Sucesso"),
    FALHA("Falha"),
    CONCLUIDO_COM_AVISOS("Concluído com Avisos");
    
    private final String descricao;
    
    StatusCarga(String descricao) {
        this.descricao = descricao;
    }
    
    public String getDescricao() {
        return descricao;
    }
    
    @Override
    public String toString() {
        return descricao;
    }
}
