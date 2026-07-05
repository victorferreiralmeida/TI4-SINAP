package com.sismop.service;

import com.sismop.domain.entity.CargaCotas;
import com.sismop.domain.enums.StatusCarga;
import com.sismop.dto.request.CargaCotasRequest;
import com.sismop.dto.response.CargaCotasResponse;
import com.sismop.dto.response.ScraperResultResponse;
import com.sismop.repository.CargaCotasRepository;
import com.sismop.service.scraper.AnbimaScraperService;
import com.sismop.service.scraper.CefScraperService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;

@Service
@Transactional
public class CargaCotasService {
    
    private static final Logger logger = LoggerFactory.getLogger(CargaCotasService.class);
    
    @Autowired
    private CargaCotasRepository cargaCotasRepository;
    
    @Autowired
    private AnbimaScraperService anbimaScraperService;
    
    @Autowired
    private CefScraperService cefScraperService;
    
    public Page<CargaCotasResponse> findAll(Pageable pageable) {
        return cargaCotasRepository.findAllByOrderByDataInicioDesc(pageable)
                .map(CargaCotasResponse::new);
    }
    
    public List<CargaCotasResponse> findAll() {
        return cargaCotasRepository.findAllByOrderByDataInicioDesc(Pageable.unpaged())
                .getContent()
                .stream()
                .map(CargaCotasResponse::new)
                .toList();
    }
    
    public CargaCotasResponse findById(UUID id) {
        return cargaCotasRepository.findById(id)
                .map(CargaCotasResponse::new)
                .orElseThrow(() -> new IllegalArgumentException("Carga não encontrada com id: " + id));
    }
    
    public List<CargaCotasResponse> findByTipoCarga(String tipoCarga) {
        return cargaCotasRepository.findByTipoCargaOrderByDataInicioDesc(tipoCarga)
                .stream()
                .map(CargaCotasResponse::new)
                .toList();
    }
    
    public List<CargaCotasResponse> findByStatus(StatusCarga status) {
        return cargaCotasRepository.findByStatusOrderByDataInicioDesc(status)
                .stream()
                .map(CargaCotasResponse::new)
                .toList();
    }
    
    public Page<CargaCotasResponse> searchCargas(String search, Pageable pageable) {
        return cargaCotasRepository.searchCargas(search, pageable)
                .map(CargaCotasResponse::new);
    }
    
    public CargaCotasResponse iniciarCarga(CargaCotasRequest request) {
        CargaCotas cargaCotas = new CargaCotas(request.getTipoCarga());
        cargaCotas.setMensagem("Iniciando carga de " + request.getTipoCarga() + "...");
        
        CargaCotas savedCarga = cargaCotasRepository.save(cargaCotas);
        
        // Executar carga de forma assíncrona
        CompletableFuture.runAsync(() -> executarCarga(savedCarga.getId()));
        
        return new CargaCotasResponse(savedCarga);
    }
    
    private void executarCarga(UUID cargaId) {
        try {
            CargaCotas carga = cargaCotasRepository.findById(cargaId)
                    .orElseThrow(() -> new IllegalArgumentException("Carga não encontrada"));
            
            // Processar carga real baseado no tipo
            switch (carga.getTipoCarga().toUpperCase()) {
                case "ANBIMA":
                    processarCargaANBIMA(carga);
                    break;
                case "CAIXA ECONÔMICA FEDERAL":
                case "CEF":
                    processarCargaCEF(carga);
                    break;
                case "AVULSAS":
                    processarCargaAvulsas(carga);
                    break;
                default:
                    throw new IllegalArgumentException("Tipo de carga não suportado: " + carga.getTipoCarga());
            }
            
        } catch (Exception e) {
            // Em caso de erro, atualizar status
            CargaCotas carga = cargaCotasRepository.findById(cargaId).orElse(null);
            if (carga != null) {
                carga.setStatus(StatusCarga.FALHA);
                carga.setMensagem("Erro durante a execução: " + e.getMessage());
                carga.setDataFim(LocalDateTime.now());
                cargaCotasRepository.save(carga);
            }
        }
    }
    
    private void processarCargaANBIMA(CargaCotas carga) {
        logger.info("Starting ANBIMA scraper process for carga ID: {}", carga.getId());
        
        try {
            ScraperResultResponse result = anbimaScraperService.scrapeQuotes();
            
            carga.setTotalCotasProcessadas(result.getTotalProcessed());
            carga.setTotalCotasSucesso(result.getTotalSuccess());
            carga.setTotalCotasErro(result.getTotalFailed());
            
            if (result.getTotalFailed() > 0 && result.getTotalSuccess() == 0) {
                carga.setStatus(StatusCarga.FALHA);
                carga.setMensagem("Falha ao processar cotas ANBIMA. Erros: " + 
                                String.join("; ", result.getErrors()));
            } else if (result.getTotalFailed() > 0) {
                carga.setStatus(StatusCarga.CONCLUIDO_COM_AVISOS);
                carga.setMensagem(String.format("Processamento concluído com avisos. Sucesso: %d, Falhas: %d, Já existentes: %d", 
                                              result.getTotalSuccess(), result.getTotalFailed(), result.getTotalAlreadyExists()));
            } else {
                carga.setStatus(StatusCarga.SUCESSO);
                carga.setMensagem(String.format("Processamento concluído com sucesso. Cotas gravadas: %d, Já existentes: %d", 
                                              result.getTotalSuccess(), result.getTotalAlreadyExists()));
            }
            
        } catch (Exception e) {
            logger.error("Error during ANBIMA scraping: {}", e.getMessage(), e);
            carga.setStatus(StatusCarga.FALHA);
            carga.setMensagem("Erro durante scraping ANBIMA: " + e.getMessage());
            carga.setTotalCotasProcessadas(0);
            carga.setTotalCotasSucesso(0);
            carga.setTotalCotasErro(0);
        }
        
        carga.setDataFim(LocalDateTime.now());
        cargaCotasRepository.save(carga);
        
        logger.info("ANBIMA scraper process completed for carga ID: {}", carga.getId());
    }
    
    private void processarCargaCEF(CargaCotas carga) {
        logger.info("Starting CEF scraper process for carga ID: {}", carga.getId());
        
        try {
            ScraperResultResponse result = cefScraperService.scrapeQuotes();
            
            carga.setTotalCotasProcessadas(result.getTotalProcessed());
            carga.setTotalCotasSucesso(result.getTotalSuccess());
            carga.setTotalCotasErro(result.getTotalFailed());
            
            if (result.getTotalFailed() > 0 && result.getTotalSuccess() == 0) {
                carga.setStatus(StatusCarga.FALHA);
                carga.setMensagem("Falha ao processar cotas CEF. Erros: " + 
                                String.join("; ", result.getErrors()));
            } else if (result.getTotalFailed() > 0) {
                carga.setStatus(StatusCarga.CONCLUIDO_COM_AVISOS);
                carga.setMensagem(String.format("Processamento concluído com avisos. Sucesso: %d, Falhas: %d, Já existentes: %d", 
                                              result.getTotalSuccess(), result.getTotalFailed(), result.getTotalAlreadyExists()));
            } else {
                carga.setStatus(StatusCarga.SUCESSO);
                carga.setMensagem(String.format("Processamento concluído com sucesso. Cotas gravadas: %d, Já existentes: %d", 
                                              result.getTotalSuccess(), result.getTotalAlreadyExists()));
            }
            
        } catch (Exception e) {
            logger.error("Error during CEF scraping: {}", e.getMessage(), e);
            carga.setStatus(StatusCarga.FALHA);
            carga.setMensagem("Erro durante scraping CEF: " + e.getMessage());
            carga.setTotalCotasProcessadas(0);
            carga.setTotalCotasSucesso(0);
            carga.setTotalCotasErro(0);
        }
        
        carga.setDataFim(LocalDateTime.now());
        cargaCotasRepository.save(carga);
        
        logger.info("CEF scraper process completed for carga ID: {}", carga.getId());
    }
    
    private void processarCargaAvulsas(CargaCotas carga) {
        // TODO: Implementar processamento de arquivos de cotas avulsas
        // Por enquanto, apenas marca como pendente de implementação
        
        carga.setStatus(StatusCarga.FALHA);
        carga.setMensagem("Processamento de cotas avulsas ainda não implementado. Use 'Carga Simulada' para testes.");
        carga.setTotalCotasProcessadas(0);
        carga.setTotalCotasSucesso(0);
        carga.setTotalCotasErro(0);
        carga.setDataFim(LocalDateTime.now());
        
        cargaCotasRepository.save(carga);
    }
    
    public void deleteCarga(UUID id) {
        if (!cargaCotasRepository.existsById(id)) {
            throw new IllegalArgumentException("Carga não encontrada com id: " + id);
        }
        cargaCotasRepository.deleteById(id);
    }
}
