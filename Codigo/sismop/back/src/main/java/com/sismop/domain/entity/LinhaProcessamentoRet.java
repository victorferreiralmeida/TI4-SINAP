package com.sismop.domain.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;

/**
 * Armazena detalhes do processamento de cada linha de um arquivo RET
 */
@Entity
@Table(name = "linhas_processamento_ret")
public class LinhaProcessamentoRet extends BaseEntity {
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_arquivo", nullable = false)
    private ArquivoRecebido arquivo;
    
    @NotNull
    @Column(name = "numero_linha", nullable = false)
    private Integer numeroLinha;
    
    @Column(name = "conteudo_linha", columnDefinition = "TEXT")
    private String conteudoLinha;
    
    @Column(name = "tipo_registro", length = 1)
    private String tipoRegistro; // 1=Header, 3=Movimento, 5=Trailer (pode ser null se linha inválida)
    
    @Column(name = "codigo_banco", length = 3)
    private String codigoBanco;
    
    @Column(name = "codigo_agencia", length = 10)
    private String codigoAgencia;
    
    @Column(name = "numero_conta", length = 20)
    private String numeroConta;
    
    @Column(name = "sucesso", nullable = false)
    private Boolean sucesso = true;
    
    @Column(name = "mensagem_erro", columnDefinition = "TEXT")
    private String mensagemErro;
    
    @Column(name = "tipo_mensagem", length = 10)
    private String tipoMensagem; // ERRO, AVISO, INFO
    
    
    public LinhaProcessamentoRet() {}
    
    public LinhaProcessamentoRet(ArquivoRecebido arquivo, Integer numeroLinha) {
        this.arquivo = arquivo;
        this.numeroLinha = numeroLinha;
        this.sucesso = true;
    }
    
    
    public ArquivoRecebido getArquivo() {
        return arquivo;
    }
    
    public void setArquivo(ArquivoRecebido arquivo) {
        this.arquivo = arquivo;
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

