package com.sismop.controller;

import com.sismop.domain.entity.ContaBancaria;
import com.sismop.domain.entity.Usuario;
import com.sismop.domain.enums.CategoriaConta;
import com.sismop.dto.response.DashboardResponse;
import com.sismop.repository.*;
import com.sismop.service.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/v1/dashboard")
@Tag(name = "Dashboard", description = "API para dados do dashboard do cliente")
@SecurityRequirement(name = "bearerAuth")
public class DashboardController {
    
    @Autowired
    private UsuarioRepository usuarioRepository;
    
    @Autowired
    private ClienteUsuarioRepository clienteUsuarioRepository;
    
    @Autowired
    private ContaBancariaRepository contaBancariaRepository;
    
    @Autowired
    private MovimentoBancarioRepository movimentoBancarioRepository;
    
    @Autowired
    private SaldoBancarioPublicadoRepository saldoBancarioPublicadoRepository;
    
    // Cores para os gráficos
    private static final Map<String, String> CORES_CATEGORIA = Map.of(
        "Fundos", "#3B82F6",
        "Poupança", "#10B981",
        "Conta Corrente", "#06B6D4",
        "Outros", "#EF4444"
    );
    
    private static final String[] CORES_CUSTODIANTE = {
        "#06B6D4", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6"
    };
    
    @GetMapping
    @Operation(summary = "Obter dados do dashboard do cliente logado")
    @PreAuthorize("hasRole('CLIENTE')")
    public ResponseEntity<?> getDashboard() {
        try {
            Usuario currentUser = getCurrentUser();
            if (currentUser == null) {
                return ResponseEntity.badRequest().body(new com.sismop.dto.response.MessageResponse("Usuário não autenticado"));
            }
            
            UUID clienteId = getClienteIdByUsuario(currentUser.getId());
            if (clienteId == null) {
                return ResponseEntity.badRequest().body(new com.sismop.dto.response.MessageResponse("Usuário não está vinculado a nenhum cliente"));
            }
            
            DashboardResponse dashboard = calcularDashboard(clienteId);
            return ResponseEntity.ok(dashboard);
            
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new com.sismop.dto.response.MessageResponse("Erro ao obter dashboard: " + e.getMessage()));
        }
    }
    
    private DashboardResponse calcularDashboard(UUID clienteId) {
        DashboardResponse response = new DashboardResponse();
        
        // Buscar todas as contas do cliente com relacionamentos
        List<ContaBancaria> contas = contaBancariaRepository.findByClienteIdWithCategoria(clienteId);
        
        // Calcular métricas
        DashboardResponse.Metricas metricas = calcularMetricas(contas);
        response.setMetricas(metricas);
        
        // Calcular alocação por tipo
        List<DashboardResponse.AlocacaoPorTipo> alocacaoPorTipo = calcularAlocacaoPorTipo(contas, metricas.getPlTotal());
        response.setAlocacaoPorTipo(alocacaoPorTipo);
        
        // Calcular alocação por custodiante
        List<DashboardResponse.AlocacaoPorCustodiante> alocacaoPorCustodiante = calcularAlocacaoPorCustodiante(contas, metricas.getPlTotal());
        response.setAlocacaoPorCustodiante(alocacaoPorCustodiante);
        
        // Calcular evolução histórica
        List<DashboardResponse.DadoHistorico> evolucaoHistorica = calcularEvolucaoHistorica(clienteId);
        response.setEvolucaoHistorica(evolucaoHistorica);
        
        // Data de atualização e status
        response.setDataAtualizacao(LocalDate.now());
        response.setStatusIntegridade("OK");
        
        return response;
    }
    
    private DashboardResponse.Metricas calcularMetricas(List<ContaBancaria> contas) {
        DashboardResponse.Metricas metricas = new DashboardResponse.Metricas();
        
        BigDecimal fundos = BigDecimal.ZERO;
        BigDecimal poupanca = BigDecimal.ZERO;
        BigDecimal contaCorrente = BigDecimal.ZERO;
        BigDecimal outros = BigDecimal.ZERO;
        
        for (ContaBancaria conta : contas) {
            BigDecimal saldo = movimentoBancarioRepository.calcularSaldoAtePeriodo(
                conta.getId(), 
                java.time.LocalDateTime.now()
            );
            if (saldo == null) {
                saldo = BigDecimal.ZERO;
            }
            
            CategoriaConta categoria = conta.getCategoria();
            
            if (categoria == CategoriaConta.FUNDOS_INVESTIMENTO) {
                fundos = fundos.add(saldo);
            } else if (categoria == CategoriaConta.POUPANCA) {
                poupanca = poupanca.add(saldo);
            } else if (categoria == CategoriaConta.CONTA_CORRENTE) {
                contaCorrente = contaCorrente.add(saldo);
            } else {
                outros = outros.add(saldo);
            }
        }
        
        // PL Total é a soma de todas as categorias
        BigDecimal plTotal = fundos.add(poupanca).add(contaCorrente).add(outros);
        
        metricas.setPlTotal(plTotal);
        metricas.setFundos(fundos);
        metricas.setPoupanca(poupanca);
        metricas.setContaCorrente(contaCorrente);
        metricas.setOutros(outros);
        
        return metricas;
    }
    
    private List<DashboardResponse.AlocacaoPorTipo> calcularAlocacaoPorTipo(
            List<ContaBancaria> contas, BigDecimal plTotal) {
        
        Map<String, BigDecimal> valoresPorTipo = new HashMap<>();
        
        for (ContaBancaria conta : contas) {
            BigDecimal saldo = movimentoBancarioRepository.calcularSaldoAtePeriodo(
                conta.getId(), 
                java.time.LocalDateTime.now()
            );
            if (saldo == null) {
                saldo = BigDecimal.ZERO;
            }
            
            CategoriaConta categoria = conta.getCategoria();
            String nomeTipo;
            
            if (categoria == CategoriaConta.FUNDOS_INVESTIMENTO) {
                nomeTipo = "Fundos";
            } else if (categoria == CategoriaConta.POUPANCA) {
                nomeTipo = "Poupança";
            } else if (categoria == CategoriaConta.CONTA_CORRENTE) {
                nomeTipo = "Conta Corrente";
            } else {
                nomeTipo = "Outros";
            }
            
            valoresPorTipo.merge(nomeTipo, saldo, BigDecimal::add);
        }
        
        List<DashboardResponse.AlocacaoPorTipo> alocacao = new ArrayList<>();
        
        for (Map.Entry<String, BigDecimal> entry : valoresPorTipo.entrySet()) {
            BigDecimal valor = entry.getValue();
            // Só adicionar se o valor for maior que zero
            if (valor.compareTo(BigDecimal.ZERO) > 0) {
                Double percentual = plTotal.compareTo(BigDecimal.ZERO) > 0
                    ? valor.divide(plTotal, 4, RoundingMode.HALF_UP).multiply(BigDecimal.valueOf(100)).doubleValue()
                    : 0.0;
                
                String color = CORES_CATEGORIA.getOrDefault(entry.getKey(), "#6B7280");
                
                alocacao.add(new DashboardResponse.AlocacaoPorTipo(
                    entry.getKey(),
                    valor,
                    percentual,
                    color
                ));
            }
        }
        
        // Ordenar por valor decrescente
        alocacao.sort((a, b) -> b.getValor().compareTo(a.getValor()));
        
        return alocacao;
    }
    
    private List<DashboardResponse.AlocacaoPorCustodiante> calcularAlocacaoPorCustodiante(
            List<ContaBancaria> contas, BigDecimal plTotal) {
        
        Map<String, BigDecimal> valoresPorBanco = new HashMap<>();
        
        for (ContaBancaria conta : contas) {
            BigDecimal saldo = movimentoBancarioRepository.calcularSaldoAtePeriodo(
                conta.getId(), 
                java.time.LocalDateTime.now()
            );
            if (saldo == null) {
                saldo = BigDecimal.ZERO;
            }
            
            String nomeBanco = conta.getBanco() != null ? conta.getBanco().getNome() : "Desconhecido";
            valoresPorBanco.merge(nomeBanco, saldo, BigDecimal::add);
        }
        
        List<DashboardResponse.AlocacaoPorCustodiante> alocacao = new ArrayList<>();
        int corIndex = 0;
        
        for (Map.Entry<String, BigDecimal> entry : valoresPorBanco.entrySet()) {
            BigDecimal valor = entry.getValue();
            // Só adicionar se o valor for maior que zero
            if (valor.compareTo(BigDecimal.ZERO) > 0) {
                Double percentual = plTotal.compareTo(BigDecimal.ZERO) > 0
                    ? valor.divide(plTotal, 4, RoundingMode.HALF_UP).multiply(BigDecimal.valueOf(100)).doubleValue()
                    : 0.0;
                
                String color = CORES_CUSTODIANTE[corIndex % CORES_CUSTODIANTE.length];
                corIndex++;
                
                alocacao.add(new DashboardResponse.AlocacaoPorCustodiante(
                    entry.getKey(),
                    valor,
                    percentual,
                    color
                ));
            }
        }
        
        // Ordenar por valor decrescente
        alocacao.sort((a, b) -> b.getValor().compareTo(a.getValor()));
        
        return alocacao;
    }
    
    private List<DashboardResponse.DadoHistorico> calcularEvolucaoHistorica(UUID clienteId) {
        List<DashboardResponse.DadoHistorico> evolucao = new ArrayList<>();
        
        // Buscar saldos publicados dos últimos 12 meses
        LocalDate dataFim = LocalDate.now();
        LocalDate dataInicio = dataFim.minusMonths(12);
        
        List<ContaBancaria> contas = contaBancariaRepository.findByClienteId(clienteId);
        List<UUID> contaIds = contas.stream().map(ContaBancaria::getId).collect(Collectors.toList());
        
        // Agrupar saldos por mês
        Map<String, BigDecimal> saldosPorMes = new TreeMap<>();
        
        // Primeiro, tentar usar saldos publicados
        for (UUID contaId : contaIds) {
            List<com.sismop.domain.entity.SaldoBancarioPublicado> saldos = 
                saldoBancarioPublicadoRepository.findByContaIdAndDataBetween(contaId, dataInicio, dataFim);
            
            for (com.sismop.domain.entity.SaldoBancarioPublicado saldo : saldos) {
                LocalDate data = saldo.getId() != null ? saldo.getId().getData() : null;
                if (data != null) {
                    String mes = data.format(DateTimeFormatter.ofPattern("MMM", Locale.forLanguageTag("pt-BR")));
                    BigDecimal saldoFinal = saldo.getSaldoFinal() != null ? saldo.getSaldoFinal() : BigDecimal.ZERO;
                    saldosPorMes.merge(mes, saldoFinal, BigDecimal::add);
                }
            }
        }
        
        // Se não houver saldos publicados, calcular baseado em movimentos bancários
        if (saldosPorMes.isEmpty()) {
            // Calcular saldo atual como ponto de referência
            BigDecimal saldoAtual = BigDecimal.ZERO;
            for (ContaBancaria conta : contas) {
                BigDecimal saldo = movimentoBancarioRepository.calcularSaldoAtePeriodo(
                    conta.getId(), 
                    java.time.LocalDateTime.now()
                );
                if (saldo != null) {
                    saldoAtual = saldoAtual.add(saldo);
                }
            }
            
            // Se houver saldo, criar um ponto histórico para o mês atual
            if (saldoAtual.compareTo(BigDecimal.ZERO) != 0) {
                String mesAtual = LocalDate.now().format(DateTimeFormatter.ofPattern("MMM", Locale.forLanguageTag("pt-BR")));
                evolucao.add(new DashboardResponse.DadoHistorico(mesAtual, saldoAtual));
            }
        } else {
            // Converter para lista de DadoHistorico
            for (Map.Entry<String, BigDecimal> entry : saldosPorMes.entrySet()) {
                evolucao.add(new DashboardResponse.DadoHistorico(
                    entry.getKey(),
                    entry.getValue()
                ));
            }
        }
        
        return evolucao;
    }
    
    private Usuario getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() instanceof UserPrincipal) {
            UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
            return usuarioRepository.findByEmail(userPrincipal.getEmail()).orElse(null);
        }
        return null;
    }
    
    private UUID getClienteIdByUsuario(UUID usuarioId) {
        return clienteUsuarioRepository.findByUsuarioId(usuarioId)
                .stream()
                .findFirst()
                .map(cu -> cu.getCliente().getId())
                .orElse(null);
    }
}

