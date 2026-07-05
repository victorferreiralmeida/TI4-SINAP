package com.sismop.domain.enums;

public enum CategoriaConta {
    FUNDOS_INVESTIMENTO("Fundos de investimento"),
    POUPANCA("Poupança"),
    CONTA_CORRENTE("Conta Corrente"),
    OUTROS("Outros");
    
    private final String descricao;
    
    CategoriaConta(String descricao) {
        this.descricao = descricao;
    }
    
    public String getDescricao() {
        return descricao;
    }
}

