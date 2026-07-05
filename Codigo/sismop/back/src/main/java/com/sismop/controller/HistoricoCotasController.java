package com.sismop.controller;

import com.sismop.dto.request.HistoricoCotasRequest;
import com.sismop.dto.response.HistoricoCotasResponse;
import com.sismop.dto.response.MessageResponse;
import com.sismop.service.HistoricoCotasService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/v1/historico-cotas")
@Tag(name = "Histórico de Cotas", description = "API para gerenciamento do histórico de cotas de fundos")
@SecurityRequirement(name = "bearerAuth")
public class HistoricoCotasController {
    
    @Autowired
    private HistoricoCotasService historicoCotasService;
    
    @GetMapping
    @Operation(summary = "Listar todo o histórico de cotas com paginação, ordenação e filtros")
    @PreAuthorize("hasRole('BACKOFFICE')")
    public ResponseEntity<Page<HistoricoCotasResponse>> getAllHistoricoCotas(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "data") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir,
            @RequestParam(required = false) String search) {
        
        Pageable pageable = createPageable(page, size, sortBy, sortDir);
        Page<HistoricoCotasResponse> historicoCotas;
        
        if (search != null && !search.trim().isEmpty()) {
            historicoCotas = historicoCotasService.searchHistorico(search, pageable);
        } else {
            historicoCotas = historicoCotasService.findAll(pageable);
        }
        
        return ResponseEntity.ok(historicoCotas);
    }
    
    private Pageable createPageable(int page, int size, String sortBy, String sortDir) {
        // Map sort fields for composite key - 'data' is inside 'id' object
        String mappedSortBy = mapSortField(sortBy);
        
        org.springframework.data.domain.Sort sort = sortDir.equalsIgnoreCase("desc") ? 
            org.springframework.data.domain.Sort.by(mappedSortBy).descending() : 
            org.springframework.data.domain.Sort.by(mappedSortBy).ascending();
        return org.springframework.data.domain.PageRequest.of(page, size, sort);
    }
    
    private String mapSortField(String sortBy) {
        // HistoricoCotas uses composite key, so 'data' is actually 'id.data'
        switch (sortBy) {
            case "data":
                return "id.data";
            case "fundoId":
                return "id.fundoId";
            case "valorCota":
                return "valorCota";
            case "fonte":
                return "fonte";
            case "obtencao":
                return "obtencao";
            default:
                return "id.data"; // default to data
        }
    }
    
    @GetMapping("/all")
    @Operation(summary = "Listar todo o histórico de cotas (sem paginação)")
    @PreAuthorize("hasRole('BACKOFFICE')")
    public ResponseEntity<List<HistoricoCotasResponse>> getAllHistoricoCotasList() {
        List<HistoricoCotasResponse> historicoCotas = historicoCotasService.findAll();
        return ResponseEntity.ok(historicoCotas);
    }
    
    @GetMapping("/fundo/{fundoId}")
    @Operation(summary = "Buscar histórico de cotas por fundo")
    @PreAuthorize("hasRole('BACKOFFICE')")
    public ResponseEntity<List<HistoricoCotasResponse>> getHistoricoCotasByFundo(@PathVariable UUID fundoId) {
        List<HistoricoCotasResponse> historicoCotas = historicoCotasService.findByFundoId(fundoId);
        return ResponseEntity.ok(historicoCotas);
    }
    
    @GetMapping("/fundo/{fundoId}/periodo")
    @Operation(summary = "Buscar histórico de cotas por fundo e período")
    @PreAuthorize("hasRole('BACKOFFICE')")
    public ResponseEntity<List<HistoricoCotasResponse>> getHistoricoCotasByFundoAndPeriodo(
            @PathVariable UUID fundoId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataInicio,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataFim) {
        List<HistoricoCotasResponse> historicoCotas = historicoCotasService.findByFundoIdAndDataBetween(fundoId, dataInicio, dataFim);
        return ResponseEntity.ok(historicoCotas);
    }
    
    @GetMapping("/data/{data}")
    @Operation(summary = "Buscar histórico de cotas por data")
    @PreAuthorize("hasRole('BACKOFFICE')")
    public ResponseEntity<List<HistoricoCotasResponse>> getHistoricoCotasByData(
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate data) {
        List<HistoricoCotasResponse> historicoCotas = historicoCotasService.findByData(data);
        return ResponseEntity.ok(historicoCotas);
    }
    
    @GetMapping("/periodo")
    @Operation(summary = "Buscar histórico de cotas por período")
    @PreAuthorize("hasRole('BACKOFFICE')")
    public ResponseEntity<List<HistoricoCotasResponse>> getHistoricoCotasByPeriodo(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataInicio,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataFim) {
        List<HistoricoCotasResponse> historicoCotas = historicoCotasService.findByDataBetween(dataInicio, dataFim);
        return ResponseEntity.ok(historicoCotas);
    }
    
    @GetMapping("/cnpj/{cnpjFundo}")
    @Operation(summary = "Buscar histórico de cotas por CNPJ do fundo")
    @PreAuthorize("hasRole('BACKOFFICE')")
    public ResponseEntity<List<HistoricoCotasResponse>> getHistoricoCotasByCnpjFundo(@PathVariable String cnpjFundo) {
        List<HistoricoCotasResponse> historicoCotas = historicoCotasService.findByFundoCnpjFundo(cnpjFundo);
        return ResponseEntity.ok(historicoCotas);
    }
    
    @GetMapping("/fonte/{fonte}")
    @Operation(summary = "Buscar histórico de cotas por fonte")
    @PreAuthorize("hasRole('BACKOFFICE')")
    public ResponseEntity<List<HistoricoCotasResponse>> getHistoricoCotasByFonte(@PathVariable String fonte) {
        List<HistoricoCotasResponse> historicoCotas = historicoCotasService.findByFonte(fonte);
        return ResponseEntity.ok(historicoCotas);
    }
    
    @GetMapping("/obtencao/{obtencao}")
    @Operation(summary = "Buscar histórico de cotas por obtenção")
    @PreAuthorize("hasRole('BACKOFFICE')")
    public ResponseEntity<List<HistoricoCotasResponse>> getHistoricoCotasByObtencao(@PathVariable String obtencao) {
        List<HistoricoCotasResponse> historicoCotas = historicoCotasService.findByObtencao(obtencao);
        return ResponseEntity.ok(historicoCotas);
    }
    
    @GetMapping("/fundo/{fundoId}/data/{data}")
    @Operation(summary = "Buscar cota específica por fundo e data")
    @PreAuthorize("hasRole('BACKOFFICE')")
    public ResponseEntity<HistoricoCotasResponse> getHistoricoCotaByFundoAndData(
            @PathVariable UUID fundoId,
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate data) {
        return historicoCotasService.findById(fundoId, data)
                .map(historicoCota -> ResponseEntity.ok(historicoCota))
                .orElse(ResponseEntity.notFound().build());
    }
    
    @PostMapping
    @Operation(summary = "Criar novo registro de histórico de cotas")
    @PreAuthorize("hasRole('BACKOFFICE')")
    public ResponseEntity<?> createHistoricoCotas(@Valid @RequestBody HistoricoCotasRequest request) {
        try {
            HistoricoCotasResponse historicoCotas = historicoCotasService.create(request);
            return ResponseEntity.status(HttpStatus.CREATED).body(historicoCotas);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }
    
    @PutMapping("/fundo/{fundoId}/data/{data}")
    @Operation(summary = "Atualizar registro de histórico de cotas")
    @PreAuthorize("hasRole('BACKOFFICE')")
    public ResponseEntity<?> updateHistoricoCotas(
            @PathVariable UUID fundoId,
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate data,
            @Valid @RequestBody HistoricoCotasRequest request) {
        try {
            HistoricoCotasResponse historicoCotas = historicoCotasService.update(fundoId, data, request);
            return ResponseEntity.ok(historicoCotas);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }
    
    @DeleteMapping("/fundo/{fundoId}/data/{data}")
    @Operation(summary = "Deletar registro de histórico de cotas")
    @PreAuthorize("hasRole('BACKOFFICE')")
    public ResponseEntity<?> deleteHistoricoCotas(
            @PathVariable UUID fundoId,
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate data) {
        try {
            historicoCotasService.delete(fundoId, data);
            return ResponseEntity.ok(new MessageResponse("Histórico de cotas deletado com sucesso"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }
    
    @PutMapping("/batch")
    @Operation(summary = "Atualizar múltiplos registros de histórico de cotas em lote")
    @PreAuthorize("hasRole('BACKOFFICE')")
    public ResponseEntity<?> updateHistoricoCotasBatch(@Valid @RequestBody List<HistoricoCotasRequest> requests) {
        try {
            List<HistoricoCotasResponse> responses = historicoCotasService.updateBatch(requests);
            return ResponseEntity.ok(responses);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }
}
