package com.sismop.dto.response;

import com.sismop.domain.entity.LinhaProcessamentoRet;

public class LinhaProcessamentoResponse {
    
    private String id;
    private Integer numeroLinha;
    private String conteudoLinha;
    private String tipoRegistro;
    private String codigoBanco;
    private String codigoAgencia;
    private String numeroConta;
    private Boolean sucesso;
    private String mensagemErro;
    private String tipoMensagem;
    
    
    public LinhaProcessamentoResponse() {}
    
    public LinhaProcessamentoResponse(LinhaProcessamentoRet linha) {
        this.id = linha.getId().toString();
        this.numeroLinha = linha.getNumeroLinha();
        this.conteudoLinha = linha.getConteudoLinha();
        this.tipoRegistro = linha.getTipoRegistro();
        this.codigoBanco = linha.getCodigoBanco();
        this.codigoAgencia = linha.getCodigoAgencia();
        this.numeroConta = linha.getNumeroConta();
        this.sucesso = linha.getSucesso();
        this.mensagemErro = linha.getMensagemErro();
        this.tipoMensagem = linha.getTipoMensagem();
    }
    
    
    public String getId() {
        return id;
    }
    
    public void setId(String id) {
        this.id = id;
    }
    
    public Integer getNumeroLinha() {
        return numeroLinha;
    }
    
    public void setNumeroLinha(Integer numeroLinha) {
        this.numeroLinha = numeroLinha;
    }
    
    public String getConteudoLinha() {
        return conteudoLinha;
    }
    
    public void setConteudoLinha(String conteudoLinha) {
        this.conteudoLinha = conteudoLinha;
    }
    
    public String getTipoRegistro() {
        return tipoRegistro;
    }
    
    public void setTipoRegistro(String tipoRegistro) {
        this.tipoRegistro = tipoRegistro;
    }
    
    public String getCodigoBanco() {
        return codigoBanco;
    }
    
    public void setCodigoBanco(String codigoBanco) {
        this.codigoBanco = codigoBanco;
    }
    
    public String getCodigoAgencia() {
        return codigoAgencia;
    }
    
    public void setCodigoAgencia(String codigoAgencia) {
        this.codigoAgencia = codigoAgencia;
    }
    
    public String getNumeroConta() {
        return numeroConta;
    }
    
    public void setNumeroConta(String numeroConta) {
        this.numeroConta = numeroConta;
    }
    
    public Boolean getSucesso() {
        return sucesso;
    }
    
    public void setSucesso(Boolean sucesso) {
        this.sucesso = sucesso;
    }
    
    public String getMensagemErro() {
        return mensagemErro;
    }
    
    public void setMensagemErro(String mensagemErro) {
        this.mensagemErro = mensagemErro;
    }
    
    public String getTipoMensagem() {
        return tipoMensagem;
    }
    
    public void setTipoMensagem(String tipoMensagem) {
        this.tipoMensagem = tipoMensagem;
    }
}

