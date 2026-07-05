package com.sismop.controller;

import com.sismop.domain.entity.CargaCotas;
import com.sismop.domain.enums.StatusCarga;
import com.sismop.dto.response.CargaCotasResponse;
import com.sismop.dto.response.ScraperResultResponse;
import com.sismop.repository.CargaCotasRepository;
import com.sismop.service.scraper.AnbimaScraperService;
import com.sismop.service.scraper.CefScraperService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.concurrent.CompletableFuture;

/**
 * REST controller for web scraper endpoints.
 * Provides async endpoints to trigger ANBIMA and CEF fund quote scrapers.
 */
@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/v1/scrapers")
@Tag(name = "Scrapers", description = "Endpoints para scrapers de cotas de fundos")
@SecurityRequirement(name = "bearerAuth")
public class ScraperController {
    
    private static final Logger logger = LoggerFactory.getLogger(ScraperController.class);
    
    @Autowired
    private AnbimaScraperService anbimaScraperService;
    
    @Autowired
    private CefScraperService cefScraperService;
    
    @Autowired
    private CargaCotasRepository cargaCotasRepository;
    
    /**
     * Triggers ANBIMA scraper asynchronously.
     * Scrapes fund quotes from ANBIMA website for all configured funds.
     * 
     * @return message indicating the scraper was started
     */
    @PostMapping("/anbima/run")
    @PreAuthorize("hasRole('BACKOFFICE')")
    @Operation(
        summary = "Executar scraper ANBIMA",
        description = "Inicia o scraper de cotas de fundos do site da ANBIMA de forma assíncrona. " +
                     "Processa todos os fundos com URL da ANBIMA configurada. Cria um registro em cargas_cotas.",
        responses = {
            @ApiResponse(
                responseCode = "202",
                description = "Scraper iniciado com sucesso",
                content = @Content(schema = @Schema(implementation = CargaCotasResponse.class))
            ),
            @ApiResponse(responseCode = "401", description = "Não autenticado"),
            @ApiResponse(responseCode = "403", description = "Sem permissão")
        }
    )
    @Transactional
    public ResponseEntity<CargaCotasResponse> runAnbimaScraper() {
        logger.info("ANBIMA scraper triggered via API");
        
        // Create CargaCotas record
        CargaCotas carga = new CargaCotas("Web Scraper ANBIMA");
        carga.setMensagem("Iniciando scraper ANBIMA...");
        CargaCotas savedCarga = cargaCotasRepository.save(carga);
        
        // Run asynchronously
        CompletableFuture.runAsync(() -> {
            try {
                ScraperResultResponse result = anbimaScraperService.scrapeQuotes();
                logger.info("ANBIMA scraper completed. Processed: {}, Success: {}, Failed: {}", 
                           result.getTotalProcessed(), result.getTotalSuccess(), result.getTotalFailed());
                
                // Update CargaCotas record
                updateCargaCotas(savedCarga.getId(), result, "ANBIMA");
            } catch (Exception e) {
                logger.error("Error during ANBIMA scraping: {}", e.getMessage(), e);
                updateCargaCotasError(savedCarga.getId(), e.getMessage());
            }
        });
        
        return ResponseEntity
            .status(HttpStatus.ACCEPTED)
            .body(new CargaCotasResponse(savedCarga));
    }
    
    /**
     * Triggers ANBIMA scraper synchronously (for testing purposes).
     * 
     * @return detailed result of the scraping operation
     */
    @PostMapping("/anbima/run-sync")
    @PreAuthorize("hasRole('BACKOFFICE')")
    @Operation(
        summary = "Executar scraper ANBIMA (síncrono)",
        description = "Inicia o scraper de cotas de fundos do site da ANBIMA e aguarda a conclusão. " +
                     "Útil para testes, mas pode demorar.",
        responses = {
            @ApiResponse(
                responseCode = "200",
                description = "Scraper executado com sucesso",
                content = @Content(schema = @Schema(implementation = ScraperResultResponse.class))
            ),
            @ApiResponse(responseCode = "401", description = "Não autenticado"),
            @ApiResponse(responseCode = "403", description = "Sem permissão"),
            @ApiResponse(responseCode = "500", description = "Erro durante execução")
        }
    )
    @Transactional
    public ResponseEntity<ScraperResultResponse> runAnbimaScraperSync() {
        logger.info("ANBIMA scraper triggered synchronously via API");
        
        // Create CargaCotas record
        CargaCotas carga = new CargaCotas("Web Scraper ANBIMA");
        carga.setMensagem("Executando scraper ANBIMA...");
        CargaCotas savedCarga = cargaCotasRepository.save(carga);
        
        try {
            ScraperResultResponse result = anbimaScraperService.scrapeQuotes();
            logger.info("ANBIMA scraper completed. Processed: {}, Success: {}, Failed: {}", 
                       result.getTotalProcessed(), result.getTotalSuccess(), result.getTotalFailed());
            
            // Update CargaCotas record
            updateCargaCotas(savedCarga.getId(), result, "ANBIMA");
            
            return ResponseEntity.ok(result);
            
        } catch (Exception e) {
            logger.error("Error during ANBIMA scraping: {}", e.getMessage(), e);
            updateCargaCotasError(savedCarga.getId(), e.getMessage());
            throw new RuntimeException("Erro ao executar scraper ANBIMA: " + e.getMessage(), e);
        }
    }
    
    /**
     * Triggers CEF scraper asynchronously.
     * Scrapes fund quotes from Caixa Econômica Federal website for all CEF funds.
     * 
     * @return message indicating the scraper was started
     */
    @PostMapping("/cef/run")
    @PreAuthorize("hasRole('BACKOFFICE')")
    @Operation(
        summary = "Executar scraper CEF",
        description = "Inicia o scraper de cotas de fundos da Caixa Econômica Federal de forma assíncrona. " +
                     "Processa todos os fundos marcados como CEF. Cria um registro em cargas_cotas.",
        responses = {
            @ApiResponse(
                responseCode = "202",
                description = "Scraper iniciado com sucesso",
                content = @Content(schema = @Schema(implementation = CargaCotasResponse.class))
            ),
            @ApiResponse(responseCode = "401", description = "Não autenticado"),
            @ApiResponse(responseCode = "403", description = "Sem permissão")
        }
    )
    @Transactional
    public ResponseEntity<CargaCotasResponse> runCefScraper() {
        logger.info("CEF scraper triggered via API");
        
        // Create CargaCotas record
        CargaCotas carga = new CargaCotas("Web Scraper CEF");
        carga.setMensagem("Iniciando scraper CEF...");
        CargaCotas savedCarga = cargaCotasRepository.save(carga);
        
        // Run asynchronously
        CompletableFuture.runAsync(() -> {
            try {
                ScraperResultResponse result = cefScraperService.scrapeQuotes();
                logger.info("CEF scraper completed. Processed: {}, Success: {}, Failed: {}", 
                           result.getTotalProcessed(), result.getTotalSuccess(), result.getTotalFailed());
                
                // Update CargaCotas record
                updateCargaCotas(savedCarga.getId(), result, "CEF");
            } catch (Exception e) {
                logger.error("Error during CEF scraping: {}", e.getMessage(), e);
                updateCargaCotasError(savedCarga.getId(), e.getMessage());
            }
        });
        
        return ResponseEntity
            .status(HttpStatus.ACCEPTED)
            .body(new CargaCotasResponse(savedCarga));
    }
    
    /**
     * Triggers CEF scraper synchronously (for testing purposes).
     * 
     * @return detailed result of the scraping operation
     */
    @PostMapping("/cef/run-sync")
    @PreAuthorize("hasRole('BACKOFFICE')")
    @Operation(
        summary = "Executar scraper CEF (síncrono)",
        description = "Inicia o scraper de cotas de fundos da CEF e aguarda a conclusão. " +
                     "Útil para testes, mas pode demorar.",
        responses = {
            @ApiResponse(
                responseCode = "200",
                description = "Scraper executado com sucesso",
                content = @Content(schema = @Schema(implementation = ScraperResultResponse.class))
            ),
            @ApiResponse(responseCode = "401", description = "Não autenticado"),
            @ApiResponse(responseCode = "403", description = "Sem permissão"),
            @ApiResponse(responseCode = "500", description = "Erro durante execução")
        }
    )
    @Transactional
    public ResponseEntity<ScraperResultResponse> runCefScraperSync() {
        logger.info("CEF scraper triggered synchronously via API");
        
        // Create CargaCotas record
        CargaCotas carga = new CargaCotas("Web Scraper CEF");
        carga.setMensagem("Executando scraper CEF...");
        CargaCotas savedCarga = cargaCotasRepository.save(carga);
        
        try {
            ScraperResultResponse result = cefScraperService.scrapeQuotes();
            logger.info("CEF scraper completed. Processed: {}, Success: {}, Failed: {}", 
                       result.getTotalProcessed(), result.getTotalSuccess(), result.getTotalFailed());
            
            // Update CargaCotas record
            updateCargaCotas(savedCarga.getId(), result, "CEF");
            
            return ResponseEntity.ok(result);
            
        } catch (Exception e) {
            logger.error("Error during CEF scraping: {}", e.getMessage(), e);
            updateCargaCotasError(savedCarga.getId(), e.getMessage());
            throw new RuntimeException("Erro ao executar scraper CEF: " + e.getMessage(), e);
        }
    }
    
    /**
     * Updates CargaCotas record with scraper results
     */
    private void updateCargaCotas(java.util.UUID cargaId, ScraperResultResponse result, String scraperType) {
        cargaCotasRepository.findById(cargaId).ifPresent(carga -> {
            carga.setTotalCotasProcessadas(result.getTotalProcessed());
            carga.setTotalCotasSucesso(result.getTotalSuccess());
            carga.setTotalCotasErro(result.getTotalFailed());
            carga.setDataFim(LocalDateTime.now());
            
            if (result.getTotalFailed() > 0 && result.getTotalSuccess() == 0) {
                carga.setStatus(StatusCarga.FALHA);
                carga.setMensagem(String.format("Scraper %s: Falha total. Erros: %s", 
                    scraperType, String.join("; ", result.getErrors())));
            } else if (result.getTotalFailed() > 0) {
                carga.setStatus(StatusCarga.CONCLUIDO_COM_AVISOS);
                carga.setMensagem(String.format("Scraper %s: Concluído com avisos. Sucesso: %d, Falhas: %d, Já existentes: %d", 
                    scraperType, result.getTotalSuccess(), result.getTotalFailed(), result.getTotalAlreadyExists()));
            } else {
                carga.setStatus(StatusCarga.SUCESSO);
                carga.setMensagem(String.format("Scraper %s: Concluído. Gravadas: %d, Já existentes: %d", 
                    scraperType, result.getTotalSuccess(), result.getTotalAlreadyExists()));
            }
            
            cargaCotasRepository.save(carga);
            logger.info("Updated CargaCotas record for {} scraper: {}", scraperType, carga.getId());
        });
    }
    
    /**
     * Updates CargaCotas record with error information
     */
    private void updateCargaCotasError(java.util.UUID cargaId, String errorMessage) {
        cargaCotasRepository.findById(cargaId).ifPresent(carga -> {
            carga.setStatus(StatusCarga.FALHA);
            carga.setMensagem("Erro durante execução: " + errorMessage);
            carga.setDataFim(LocalDateTime.now());
            carga.setTotalCotasProcessadas(0);
            carga.setTotalCotasSucesso(0);
            carga.setTotalCotasErro(0);
            
            cargaCotasRepository.save(carga);
            logger.info("Updated CargaCotas record with error: {}", carga.getId());
        });
    }
}


