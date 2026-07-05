package com.sismop.controller;

import com.sismop.dto.request.FundoAtivoRequest;
import com.sismop.dto.response.FundoAtivoResponse;
import com.sismop.dto.response.ImportResultResponse;
import com.sismop.dto.response.MessageResponse;
import com.sismop.service.FundoAtivoImportService;
import com.sismop.service.FundoAtivoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/v1/fundos")
@Tag(name = "Fundos Ativos", description = "API para gerenciamento de fundos ativos")
@SecurityRequirement(name = "bearerAuth")
public class FundoAtivoController {
    
    @Autowired
    private FundoAtivoService fundoAtivoService;
    
    @Autowired
    private FundoAtivoImportService fundoAtivoImportService;
    
    @GetMapping
    @Operation(summary = "Listar todos os fundos ativos com paginação, ordenação e filtros")
    @PreAuthorize("hasRole('BACKOFFICE')")
    public ResponseEntity<Page<FundoAtivoResponse>> getAllFundos(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "nome") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir,
            @RequestParam(required = false) String search) {
        
        Pageable pageable = createPageable(page, size, sortBy, sortDir);
        Page<FundoAtivoResponse> fundos;
        
        if (search != null && !search.trim().isEmpty()) {
            fundos = fundoAtivoService.searchFundos(search, pageable);
        } else {
            fundos = fundoAtivoService.findAll(pageable);
        }
        
        return ResponseEntity.ok(fundos);
    }
    
    private Pageable createPageable(int page, int size, String sortBy, String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase("desc") ? 
            Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        return org.springframework.data.domain.PageRequest.of(page, size, sort);
    }
    
    @GetMapping("/all")
    @Operation(summary = "Listar todos os fundos ativos (sem paginação)")
    @PreAuthorize("hasRole('BACKOFFICE')")
    public ResponseEntity<List<FundoAtivoResponse>> getAllFundosList() {
        List<FundoAtivoResponse> fundos = fundoAtivoService.findAll();
        return ResponseEntity.ok(fundos);
    }
    
    @GetMapping("/{id}")
    @Operation(summary = "Buscar fundo por ID")
    @PreAuthorize("hasRole('BACKOFFICE')")
    public ResponseEntity<FundoAtivoResponse> getFundoById(@PathVariable UUID id) {
        return fundoAtivoService.findById(id)
                .map(fundo -> ResponseEntity.ok(fundo))
                .orElse(ResponseEntity.notFound().build());
    }
    
    @GetMapping("/cnpj/{cnpjFundo}")
    @Operation(summary = "Buscar fundo por CNPJ")
    @PreAuthorize("hasRole('BACKOFFICE')")
    public ResponseEntity<FundoAtivoResponse> getFundoByCnpj(@PathVariable String cnpjFundo) {
        return fundoAtivoService.findByCnpjFundo(cnpjFundo)
                .map(fundo -> ResponseEntity.ok(fundo))
                .orElse(ResponseEntity.notFound().build());
    }
    
    @GetMapping("/search/nome")
    @Operation(summary = "Buscar fundos por nome")
    @PreAuthorize("hasRole('BACKOFFICE')")
    public ResponseEntity<List<FundoAtivoResponse>> searchByNome(@RequestParam String nome) {
        List<FundoAtivoResponse> fundos = fundoAtivoService.findByNomeContaining(nome);
        return ResponseEntity.ok(fundos);
    }
    
    @GetMapping("/search/administrador")
    @Operation(summary = "Buscar fundos por administrador")
    @PreAuthorize("hasRole('BACKOFFICE')")
    public ResponseEntity<List<FundoAtivoResponse>> searchByAdministrador(@RequestParam String administrador) {
        List<FundoAtivoResponse> fundos = fundoAtivoService.findByAdministradorContaining(administrador);
        return ResponseEntity.ok(fundos);
    }
    
    @GetMapping("/search/classe")
    @Operation(summary = "Buscar fundos por classe")
    @PreAuthorize("hasRole('BACKOFFICE')")
    public ResponseEntity<List<FundoAtivoResponse>> searchByClasse(@RequestParam String classe) {
        List<FundoAtivoResponse> fundos = fundoAtivoService.findByClasse(classe);
        return ResponseEntity.ok(fundos);
    }
    
    @PostMapping
    @Operation(summary = "Criar novo fundo ativo")
    @PreAuthorize("hasRole('BACKOFFICE')")
    public ResponseEntity<?> createFundo(@Valid @RequestBody FundoAtivoRequest request) {
        try {
            FundoAtivoResponse fundo = fundoAtivoService.create(request);
            return ResponseEntity.status(HttpStatus.CREATED).body(fundo);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }
    
    @PutMapping("/{id}")
    @Operation(summary = "Atualizar fundo ativo")
    @PreAuthorize("hasRole('BACKOFFICE')")
    public ResponseEntity<?> updateFundo(@PathVariable UUID id, @Valid @RequestBody FundoAtivoRequest request) {
        try {
            FundoAtivoResponse fundo = fundoAtivoService.update(id, request);
            return ResponseEntity.ok(fundo);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }
    
    @DeleteMapping("/{id}")
    @Operation(summary = "Deletar fundo ativo")
    @PreAuthorize("hasRole('BACKOFFICE')")
    public ResponseEntity<?> deleteFundo(@PathVariable UUID id) {
        try {
            fundoAtivoService.delete(id);
            return ResponseEntity.ok(new MessageResponse("Fundo deletado com sucesso"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }
    
    @PostMapping("/import-csv")
    @Operation(summary = "Importar fundos de arquivo CSV",
               description = "Importa fundos a partir de arquivo CSV com formato: " +
                          "nome_ativo,cnpj_ativo,cod_anbima,url_cota_fundo,url_cota_cvm,url_cota_anbima")
    @PreAuthorize("hasRole('BACKOFFICE')")
    public ResponseEntity<ImportResultResponse> importFromCsv(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "updateExisting", defaultValue = "false") boolean updateExisting) {
        
        if (file.isEmpty()) {
            ImportResultResponse errorResult = new ImportResultResponse();
            errorResult.addError("Arquivo", "Arquivo CSV está vazio");
            return ResponseEntity.badRequest().body(errorResult);
        }
        
        if (!file.getOriginalFilename().toLowerCase().endsWith(".csv")) {
            ImportResultResponse errorResult = new ImportResultResponse();
            errorResult.addError("Arquivo", "Arquivo deve ter extensão .csv");
            return ResponseEntity.badRequest().body(errorResult);
        }
        
        try {
            ImportResultResponse result = fundoAtivoImportService.importFromCsv(file, updateExisting);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            ImportResultResponse errorResult = new ImportResultResponse();
            errorResult.addError("Sistema", "Erro ao processar arquivo: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResult);
        }
    }
}
