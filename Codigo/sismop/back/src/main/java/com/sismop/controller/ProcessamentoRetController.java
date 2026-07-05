package com.sismop.controller;

import com.sismop.dto.response.ArquivoRecebidoResponse;
import com.sismop.dto.response.LinhaProcessamentoResponse;
import com.sismop.dto.response.MessageResponse;
import com.sismop.dto.response.ProcessarRetResponse;
import com.sismop.repository.ArquivoRecebidoRepository;
import com.sismop.repository.LinhaProcessamentoRetRepository;
import com.sismop.repository.MovimentoBancarioRepository;
import com.sismop.service.ProcessamentoRetService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/processamento-ret")
@Tag(name = "Processamento RET", description = "Endpoints para processamento de arquivos .ret (CNAB 240)")
@SecurityRequirement(name = "bearerAuth")
public class ProcessamentoRetController {
    
    private static final Logger logger = LoggerFactory.getLogger(ProcessamentoRetController.class);
    
    @Autowired
    private ProcessamentoRetService processamentoRetService;
    
    @Autowired
    private ArquivoRecebidoRepository arquivoRecebidoRepository;
    
    @Autowired
    private LinhaProcessamentoRetRepository linhaProcessamentoRetRepository;
    
    @Autowired
    private MovimentoBancarioRepository movimentoBancarioRepository;
    
    
    @PostMapping("/upload")
    @Operation(
        summary = "Upload e processamento de arquivo RET",
        description = "Faz upload de um arquivo .ret (CNAB 240 Segmento E) e processa " +
                     "os movimentos bancários e saldos. Este endpoint substitui a procedure " +
                     "SISMOP_CARGA_MOVIMENTO."
    )
    @PreAuthorize("hasRole('BACKOFFICE')")
    public ResponseEntity<?> uploadArquivoRet(
            @Parameter(description = "Arquivo .ret no formato CNAB 240", required = true)
            @RequestParam("arquivo") MultipartFile arquivo,
            
            @Parameter(description = "ID do cliente", required = true)
            @RequestParam("clienteId") UUID clienteId,
            
            @Parameter(description = "Código COMPE do banco (ex: 001 para BB, 104 para CEF)", required = true)
            @RequestParam("codigoBanco") String codigoBanco) {
        
        logger.info("Recebendo arquivo RET: {} - Cliente: {} - Banco: {}", 
                   arquivo.getOriginalFilename(), clienteId, codigoBanco);
        
        // Validações básicas
        if (arquivo.isEmpty()) {
            return ResponseEntity.badRequest()
                .body(new MessageResponse("Arquivo vazio"));
        }
        
        String fileName = arquivo.getOriginalFilename();
        if (fileName == null || (!fileName.toLowerCase().endsWith(".ret") && 
                                 !fileName.toLowerCase().endsWith(".txt"))) {
            return ResponseEntity.badRequest()
                .body(new MessageResponse("Arquivo deve ter extensão .ret ou .txt"));
        }
        
        // Processar arquivo
        try {
            ProcessarRetResponse response = processamentoRetService
                .processarArquivoRet(arquivo, clienteId, codigoBanco);
            
            if (response.isSucesso()) {
                logger.info("Arquivo {} processado com sucesso: {} movimentos, {} saldos", 
                           fileName, response.getTotalMovimentosImportados(), 
                           response.getTotalSaldosImportados());
                return ResponseEntity.ok(response);
            } else {
                logger.warn("Arquivo {} processado com erros: {}", 
                           fileName, response.getErros());
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
            }
            
        } catch (IllegalArgumentException e) {
            logger.error("Erro de validação ao processar arquivo {}: {}", fileName, e.getMessage());
            return ResponseEntity.badRequest()
                .body(new MessageResponse("Erro de validação: " + e.getMessage()));
                
        } catch (Exception e) {
            logger.error("Erro ao processar arquivo {}", fileName, e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(new MessageResponse("Erro ao processar arquivo: " + e.getMessage()));
        }
    }
    
    
    @GetMapping("/health")
    @Operation(
        summary = "Health check do serviço de processamento RET",
        description = "Verifica se o serviço de processamento está funcionando"
    )
    public ResponseEntity<MessageResponse> healthCheck() {
        return ResponseEntity.ok(new MessageResponse("Serviço de processamento RET está ativo"));
    }
    
    
    @GetMapping("/historico")
    @Operation(
        summary = "Listar histórico de arquivos processados",
        description = "Retorna lista de todos os arquivos .ret processados com estatísticas"
    )
    @PreAuthorize("hasRole('BACKOFFICE')")
    public ResponseEntity<List<ArquivoRecebidoResponse>> listarHistorico() {
        try {
            List<ArquivoRecebidoResponse> historico = arquivoRecebidoRepository.findAll()
                .stream()
                .map(arquivo -> {
                    ArquivoRecebidoResponse response = new ArquivoRecebidoResponse(arquivo);
                    
                    // Adicionar estatísticas
                    long totalLinhas = linhaProcessamentoRetRepository
                        .count();
                    long totalErros = linhaProcessamentoRetRepository
                        .countErrosByArquivoId(arquivo.getId());
                    long totalAvisos = linhaProcessamentoRetRepository
                        .countAvisosByArquivoId(arquivo.getId());
                    long totalMovimentos = movimentoBancarioRepository
                        .findByArquivoId(arquivo.getId()).size();
                    
                    response.setTotalLinhas(totalLinhas);
                    response.setTotalErros(totalErros);
                    response.setTotalAvisos(totalAvisos);
                    response.setTotalMovimentos(totalMovimentos);
                    
                    return response;
                })
                .collect(Collectors.toList());
            
            return ResponseEntity.ok(historico);
            
        } catch (Exception e) {
            logger.error("Erro ao buscar histórico", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    
    @GetMapping("/{arquivoId}/detalhes")
    @Operation(
        summary = "Buscar detalhes de processamento de um arquivo",
        description = "Retorna detalhes linha por linha do processamento de um arquivo específico"
    )
    @PreAuthorize("hasRole('BACKOFFICE')")
    public ResponseEntity<?> buscarDetalhes(@PathVariable UUID arquivoId) {
        try {
            // Verificar se arquivo existe
            if (!arquivoRecebidoRepository.existsById(arquivoId)) {
                return ResponseEntity.notFound().build();
            }
            
            // Buscar linhas processadas
            List<LinhaProcessamentoResponse> linhas = linhaProcessamentoRetRepository
                .findByArquivoIdOrderByNumeroLinhaAsc(arquivoId)
                .stream()
                .map(LinhaProcessamentoResponse::new)
                .collect(Collectors.toList());
            
            return ResponseEntity.ok(linhas);
            
        } catch (Exception e) {
            logger.error("Erro ao buscar detalhes do arquivo {}", arquivoId, e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(new MessageResponse("Erro ao buscar detalhes: " + e.getMessage()));
        }
    }
    
    
    @GetMapping("/{arquivoId}")
    @Operation(
        summary = "Buscar arquivo processado por ID",
        description = "Retorna informações completas de um arquivo processado"
    )
    @PreAuthorize("hasRole('BACKOFFICE')")
    public ResponseEntity<?> buscarArquivo(@PathVariable UUID arquivoId) {
        return arquivoRecebidoRepository.findById(arquivoId)
            .map(arquivo -> {
                ArquivoRecebidoResponse response = new ArquivoRecebidoResponse(arquivo);
                
                // Adicionar estatísticas
                long totalLinhas = linhaProcessamentoRetRepository
                    .findByArquivoIdOrderByNumeroLinhaAsc(arquivoId).size();
                long totalErros = linhaProcessamentoRetRepository
                    .countErrosByArquivoId(arquivoId);
                long totalAvisos = linhaProcessamentoRetRepository
                    .countAvisosByArquivoId(arquivoId);
                long totalMovimentos = movimentoBancarioRepository
                    .findByArquivoId(arquivoId).size();
                
                response.setTotalLinhas(totalLinhas);
                response.setTotalErros(totalErros);
                response.setTotalAvisos(totalAvisos);
                response.setTotalMovimentos(totalMovimentos);
                
                return ResponseEntity.ok(response);
            })
            .orElse(ResponseEntity.notFound().build());
    }
}

