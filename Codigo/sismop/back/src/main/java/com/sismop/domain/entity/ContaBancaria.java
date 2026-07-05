package com.sismop.domain.entity;

import com.sismop.domain.enums.CategoriaConta;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "contas_bancarias")
public class ContaBancaria extends BaseEntity {
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_banco", nullable = false)
    private Banco banco;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_agencia", nullable = false)
    private AgenciaBancaria agencia;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_cliente", nullable = false)
    private Cliente cliente;
    
    @NotBlank
    @Column(nullable = false, length = 20)
    private String numero;
    
    @Column(length = 1)
    private String dv;
    
    @Column(length = 20)
    private String tipo;
    
    @Column(length = 3)
    private String moeda = "BRL";
    
    @NotNull
    @Column(nullable = false)
    private Boolean ativa = true;
    
    @Enumerated(EnumType.STRING)
    @Column(length = 30)
    private CategoriaConta categoria;
    
    @OneToMany(mappedBy = "conta", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Set<ContaProjeto> contaProjetos = new HashSet<>();
    
    @OneToMany(mappedBy = "conta", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Set<MovimentoBancario> movimentos = new HashSet<>();
    
    @OneToMany(mappedBy = "conta", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Set<MovimentoDiarioSintetico> movimentosSinteticos = new HashSet<>();
    
    @OneToMany(mappedBy = "conta", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Set<ContaFundo> contaFundos = new HashSet<>();
    
    @OneToMany(mappedBy = "conta", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Set<HistoricoContaPoupanca> historicosPoupanca = new HashSet<>();
    
    @OneToMany(mappedBy = "conta", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Set<SaldoBancarioPublicado> saldosPublicados = new HashSet<>();
    
    
    public ContaBancaria() {}
    
    public ContaBancaria(Banco banco, AgenciaBancaria agencia, Cliente cliente, String numero) {
        this.banco = banco;
        this.agencia = agencia;
        this.cliente = cliente;
        this.numero = numero;
        this.ativa = true;
        this.moeda = "BRL";
    }
    
    
    public Banco getBanco() {
        return banco;
    }
    
    public void setBanco(Banco banco) {
        this.banco = banco;
    }
    
    public AgenciaBancaria getAgencia() {
        return agencia;
    }
    
    public void setAgencia(AgenciaBancaria agencia) {
        this.agencia = agencia;
    }
    
    public Cliente getCliente() {
        return cliente;
    }
    
    public void setCliente(Cliente cliente) {
        this.cliente = cliente;
    }
    
    public String getNumero() {
        return numero;
    }
    
    public void setNumero(String numero) {
        this.numero = numero;
    }
    
    public String getDv() {
        return dv;
    }
    
    public void setDv(String dv) {
        this.dv = dv;
    }
    
    public String getTipo() {
        return tipo;
    }
    
    public void setTipo(String tipo) {
        this.tipo = tipo;
    }
    
    public String getMoeda() {
        return moeda;
    }
    
    public void setMoeda(String moeda) {
        this.moeda = moeda;
    }
    
    public Boolean getAtiva() {
        return ativa;
    }
    
    public void setAtiva(Boolean ativa) {
        this.ativa = ativa;
    }
    
    public Set<ContaProjeto> getContaProjetos() {
        return contaProjetos;
    }
    
    public void setContaProjetos(Set<ContaProjeto> contaProjetos) {
        this.contaProjetos = contaProjetos;
    }
    
    public Set<MovimentoBancario> getMovimentos() {
        return movimentos;
    }
    
    public void setMovimentos(Set<MovimentoBancario> movimentos) {
        this.movimentos = movimentos;
    }
    
    public Set<MovimentoDiarioSintetico> getMovimentosSinteticos() {
        return movimentosSinteticos;
    }
    
    public void setMovimentosSinteticos(Set<MovimentoDiarioSintetico> movimentosSinteticos) {
        this.movimentosSinteticos = movimentosSinteticos;
    }
    
    public Set<ContaFundo> getContaFundos() {
        return contaFundos;
    }
    
    public void setContaFundos(Set<ContaFundo> contaFundos) {
        this.contaFundos = contaFundos;
    }
    
    public Set<HistoricoContaPoupanca> getHistoricosPoupanca() {
        return historicosPoupanca;
    }
    
    public void setHistoricosPoupanca(Set<HistoricoContaPoupanca> historicosPoupanca) {
        this.historicosPoupanca = historicosPoupanca;
    }
    
    public Set<SaldoBancarioPublicado> getSaldosPublicados() {
        return saldosPublicados;
    }
    
    public void setSaldosPublicados(Set<SaldoBancarioPublicado> saldosPublicados) {
        this.saldosPublicados = saldosPublicados;
    }
    
    /**
     * Determina a categoria da conta.
     * Prioridade: Campo persistido > Relacionamentos (Fundos > Poupança) > Outros
     */
    public CategoriaConta getCategoria() {
        // Se houver categoria definida manualmente, usar ela
        if (categoria != null) {
            return categoria;
        }
        
        // Caso contrário, calcular baseado nos relacionamentos
        // Verificar se a conta tem relacionamento com fundos de investimento
        if (contaFundos != null && !contaFundos.isEmpty()) {
            return CategoriaConta.FUNDOS_INVESTIMENTO;
        }
        
        // Verificar se a conta tem histórico de poupança
        if (historicosPoupanca != null && !historicosPoupanca.isEmpty()) {
            return CategoriaConta.POUPANCA;
        }
        
        // Verificar se é conta corrente pelo tipo
        if (tipo != null && (tipo.contains("CORRENTE") || tipo.equals("003"))) {
            return CategoriaConta.CONTA_CORRENTE;
        }
        
        // Caso padrão
        return CategoriaConta.OUTROS;
    }
    
    public void setCategoria(CategoriaConta categoria) {
        this.categoria = categoria;
    }
}
