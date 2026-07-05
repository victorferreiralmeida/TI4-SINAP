package com.sismop.service;

import com.sismop.domain.entity.CargaCotas;
import com.sismop.domain.entity.FundoAtivo;
import com.sismop.domain.entity.HistoricoCotas;
import com.sismop.domain.entity.HistoricoCotasId;
import com.sismop.domain.enums.StatusCarga;
import com.sismop.dto.request.CargaCotasRequest;
import com.sismop.dto.response.CargaCotasResponse;
import com.sismop.repository.CargaCotasRepository;
import com.sismop.repository.FundoAtivoRepository;
import com.sismop.repository.HistoricoCotasRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;

@Service
@Transactional
public class CargaCotasSimuladaService {
    
    @Autowired
    private CargaCotasRepository cargaCotasRepository;
    
    @Autowired
    private FundoAtivoRepository fundoAtivoRepository;
    
    @Autowired
    private HistoricoCotasRepository historicoCotasRepository;
    
    public CargaCotasResponse iniciarCargaSimulada(CargaCotasRequest request) {
        CargaCotas cargaCotas = new CargaCotas("SIMULADA - " + request.getTipoCarga());
        cargaCotas.setMensagem("Iniciando carga simulada de " + request.getTipoCarga() + "...");
        
        CargaCotas savedCarga = cargaCotasRepository.save(cargaCotas);
        
        // Executar carga simulada de forma assíncrona
        CompletableFuture.runAsync(() -> executarCargaSimulada(savedCarga.getId(), request.getTipoCarga()));
        
        return new CargaCotasResponse(savedCarga);
    }
    
    private void executarCargaSimulada(UUID cargaId, String tipoCarga) {
        try {
            CargaCotas carga = cargaCotasRepository.findById(cargaId)
                    .orElseThrow(() -> new IllegalArgumentException("Carga não encontrada"));
            
            // Simular processamento baseado no tipo de carga
            switch (tipoCarga.toUpperCase()) {
                case "ANBIMA":
                    processarCargaSimuladaANBIMA(carga);
                    break;
                case "CAIXA ECONÔMICA FEDERAL":
                case "CEF":
                    processarCargaSimuladaCEF(carga);
                    break;
                case "AVULSAS":
                    processarCargaSimuladaAvulsas(carga);
                    break;
                default:
                    throw new IllegalArgumentException("Tipo de carga não suportado: " + tipoCarga);
            }
            
        } catch (Exception e) {
            // Em caso de erro, atualizar status
            CargaCotas carga = cargaCotasRepository.findById(cargaId).orElse(null);
            if (carga != null) {
                carga.setStatus(StatusCarga.FALHA);
                carga.setMensagem("Erro durante a simulação: " + e.getMessage());
                carga.setDataFim(LocalDateTime.now());
                cargaCotasRepository.save(carga);
            }
        }
    }
    
    private void processarCargaSimuladaANBIMA(CargaCotas carga) {
        try {
            // Simular processamento ANBIMA
            Thread.sleep(2000); // Simular tempo de processamento
            
            // Criar cotas simuladas para demonstração (menos cotas para teste)
            int quantidadeCotas = 15 + (int)(Math.random() * 16); // Entre 15 e 30 cotas
            criarCotasSimuladas(carga, quantidadeCotas, "ANBIMA");
            
            carga.setStatus(StatusCarga.SUCESSO);
            carga.setMensagem("Carga ANBIMA simulada concluída sem erros. " + quantidadeCotas + " cotas processadas.");
            carga.setTotalCotasProcessadas(quantidadeCotas);
            carga.setTotalCotasSucesso(quantidadeCotas);
            carga.setTotalCotasErro(0);
            carga.setDataFim(LocalDateTime.now());
            
            cargaCotasRepository.save(carga);
            
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new RuntimeException("Processamento interrompido", e);
        }
    }
    
    private void processarCargaSimuladaCEF(CargaCotas carga) {
        try {
            // Simular processamento CEF
            Thread.sleep(3000); // Simular tempo de processamento
            
            // Simular sucesso ou falha baseado em alguma lógica
            if (Math.random() > 0.3) { // 70% de chance de sucesso
                int quantidadeCotas = 20 + (int)(Math.random() * 11); // Entre 20 e 30 cotas
                criarCotasSimuladas(carga, quantidadeCotas, "CEF");
                
                carga.setStatus(StatusCarga.SUCESSO);
                carga.setMensagem("Carga CEF simulada finalizada com sucesso. " + quantidadeCotas + " cotas processadas.");
                carga.setTotalCotasProcessadas(quantidadeCotas);
                carga.setTotalCotasSucesso(quantidadeCotas);
                carga.setTotalCotasErro(0);
            } else {
                carga.setStatus(StatusCarga.FALHA);
                carga.setMensagem("Erro de conexão simulado com a API da CEF.");
                carga.setTotalCotasProcessadas(0);
                carga.setTotalCotasSucesso(0);
                carga.setTotalCotasErro(0);
            }
            
            carga.setDataFim(LocalDateTime.now());
            cargaCotasRepository.save(carga);
            
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new RuntimeException("Processamento interrompido", e);
        }
    }
    
    private void processarCargaSimuladaAvulsas(CargaCotas carga) {
        try {
            // Simular processamento de cotas avulsas
            Thread.sleep(1500); // Simular tempo de processamento
            
            // Simular diferentes cenários
            double random = Math.random();
            if (random > 0.7) { // 30% de chance de falha
                carga.setStatus(StatusCarga.FALHA);
                carga.setMensagem("Formato de arquivo inválido simulado para cotas avulsas.");
                carga.setTotalCotasProcessadas(0);
                carga.setTotalCotasSucesso(0);
                carga.setTotalCotasErro(0);
            } else if (random > 0.4) { // 30% de chance de avisos
                int quantidadeCotas = 18 + (int)(Math.random() * 13); // Entre 18 e 30 cotas
                criarCotasSimuladas(carga, quantidadeCotas, "AVULSAS");
                
                carga.setStatus(StatusCarga.CONCLUIDO_COM_AVISOS);
                carga.setMensagem("Carga simulada concluída, 2 cotas com divergências. " + quantidadeCotas + " cotas processadas.");
                carga.setTotalCotasProcessadas(quantidadeCotas);
                carga.setTotalCotasSucesso(quantidadeCotas - 2);
                carga.setTotalCotasErro(2);
            } else { // 40% de chance de sucesso
                int quantidadeCotas = 15 + (int)(Math.random() * 16); // Entre 15 e 30 cotas
                criarCotasSimuladas(carga, quantidadeCotas, "AVULSAS");
                
                carga.setStatus(StatusCarga.SUCESSO);
                carga.setMensagem("Processando " + quantidadeCotas + " cotas avulsas simuladas.");
                carga.setTotalCotasProcessadas(quantidadeCotas);
                carga.setTotalCotasSucesso(quantidadeCotas);
                carga.setTotalCotasErro(0);
            }
            
            carga.setDataFim(LocalDateTime.now());
            cargaCotasRepository.save(carga);
            
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new RuntimeException("Processamento interrompido", e);
        }
    }
    
    private void criarCotasSimuladas(CargaCotas carga, int quantidade, String fonte) {
        // Criar cotas simuladas simples sem depender de fundos
        criarCotasSimuladasSimples(carga, quantidade, fonte);
    }
    
    
    private void criarCotasSimuladasSimples(CargaCotas carga, int quantidade, String fonte) {
        System.out.println("Criando " + quantidade + " cotas simuladas simples...");
        
        // Simular criação de cotas sem persistir no banco
        // Apenas atualizar os contadores da carga
        carga.setTotalCotasProcessadas(quantidade);
        carga.setTotalCotasSucesso(quantidade);
        carga.setTotalCotasErro(0);
        
        System.out.println("Cotas simuladas criadas: " + quantidade);
        System.out.println("Nota: Cotas não foram persistidas no banco (sem fundos disponíveis)");
    }
}
