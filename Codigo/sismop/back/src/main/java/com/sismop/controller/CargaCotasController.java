package com.sismop.controller;

import com.sismop.domain.enums.StatusCarga;
import com.sismop.dto.request.CargaCotasRequest;
import com.sismop.dto.response.CargaCotasResponse;
import com.sismop.service.CargaCotasService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/v1/cargas-cotas")
@Tag(name = "Carga de Cotas", description = "API para gerenciamento de cargas de cotas")
@SecurityRequirement(name = "bearerAuth")
public class CargaCotasController {
    
    @Autowired
    private CargaCotasService cargaCotasService;
    
    @GetMapping
    @PreAuthorize("hasRole('BACKOFFICE')")
    @Operation(summary = "Listar todas as cargas de cotas com paginação, ordenação e filtros", description = "Recupera todas as cargas com paginação (apenas BACKOFFICE)")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Cargas recuperadas com sucesso"),
        @ApiResponse(responseCode = "401", description = "Não autorizado"),
        @ApiResponse(responseCode = "403", description = "Proibido - Apenas usuários BACKOFFICE são permitidos")
    })
    public ResponseEntity<Page<CargaCotasResponse>> getAllCargas(
            @Parameter(description = "Número da página (inicia em 0)")
            @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Tamanho da página")
            @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "Campo de ordenação")
            @RequestParam(defaultValue = "dataInicio") String sortBy,
            @Parameter(description = "Direção da ordenação (asc/desc)")
            @RequestParam(defaultValue = "desc") String sortDir,
            @Parameter(description = "Termo de busca (pesquisa em tipoCarga, status, mensagem)")
            @RequestParam(required = false) String search) {
        
        Sort sort = sortDir.equalsIgnoreCase("desc") ? 
            Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<CargaCotasResponse> cargas;
        
        if (search != null && !search.trim().isEmpty()) {
            cargas = cargaCotasService.searchCargas(search, pageable);
        } else {
            cargas = cargaCotasService.findAll(pageable);
        }
        
        return ResponseEntity.ok(cargas);
    }
    
    @GetMapping("/all")
    @PreAuthorize("hasRole('BACKOFFICE')")
    @Operation(summary = "Listar todas as cargas (sem paginação)", description = "Recupera todas as cargas sem paginação (apenas BACKOFFICE)")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Cargas recuperadas com sucesso"),
        @ApiResponse(responseCode = "401", description = "Não autorizado"),
        @ApiResponse(responseCode = "403", description = "Proibido - Apenas usuários BACKOFFICE são permitidos")
    })
    public ResponseEntity<List<CargaCotasResponse>> getAllCargasList() {
        return ResponseEntity.ok(cargaCotasService.findAll());
    }
    
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('BACKOFFICE')")
    @Operation(summary = "Obter carga por ID", description = "Recupera uma carga específica pelo seu ID (apenas BACKOFFICE)")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Carga recuperada com sucesso"),
        @ApiResponse(responseCode = "404", description = "Carga não encontrada"),
        @ApiResponse(responseCode = "401", description = "Não autorizado"),
        @ApiResponse(responseCode = "403", description = "Proibido - Apenas usuários BACKOFFICE são permitidos")
    })
    public ResponseEntity<CargaCotasResponse> getCargaById(
            @Parameter(description = "ID da carga") @PathVariable UUID id) {
        return ResponseEntity.ok(cargaCotasService.findById(id));
    }
    
    @GetMapping("/tipo/{tipoCarga}")
    @PreAuthorize("hasRole('BACKOFFICE')")
    @Operation(summary = "Obter cargas por tipo", description = "Recupera cargas por tipo (ANBIMA, CEF, Avulsas)")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Cargas recuperadas com sucesso"),
        @ApiResponse(responseCode = "401", description = "Não autorizado"),
        @ApiResponse(responseCode = "403", description = "Proibido - Apenas usuários BACKOFFICE são permitidos")
    })
    public ResponseEntity<List<CargaCotasResponse>> getCargasByTipo(
            @Parameter(description = "Tipo da carga") @PathVariable String tipoCarga) {
        return ResponseEntity.ok(cargaCotasService.findByTipoCarga(tipoCarga));
    }
    
    @GetMapping("/status/{status}")
    @PreAuthorize("hasRole('BACKOFFICE')")
    @Operation(summary = "Obter cargas por status", description = "Recupera cargas por status")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Cargas recuperadas com sucesso"),
        @ApiResponse(responseCode = "401", description = "Não autorizado"),
        @ApiResponse(responseCode = "403", description = "Proibido - Apenas usuários BACKOFFICE são permitidos")
    })
    public ResponseEntity<List<CargaCotasResponse>> getCargasByStatus(
            @Parameter(description = "Status da carga") @PathVariable StatusCarga status) {
        return ResponseEntity.ok(cargaCotasService.findByStatus(status));
    }
    
    @PostMapping
    @PreAuthorize("hasRole('BACKOFFICE')")
    @Operation(summary = "Iniciar carga de cotas", description = "Inicia uma nova carga de cotas (apenas BACKOFFICE)")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Carga iniciada com sucesso"),
        @ApiResponse(responseCode = "400", description = "Dados inválidos"),
        @ApiResponse(responseCode = "401", description = "Não autorizado"),
        @ApiResponse(responseCode = "403", description = "Proibido - Apenas usuários BACKOFFICE são permitidos")
    })
    public ResponseEntity<CargaCotasResponse> iniciarCarga(@Valid @RequestBody CargaCotasRequest request) {
        CargaCotasResponse response = cargaCotasService.iniciarCarga(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
    
    @GetMapping("/em-processamento")
    @PreAuthorize("hasRole('BACKOFFICE')")
    @Operation(summary = "Obter cargas em processamento", description = "Recupera cargas que estão em processamento (possíveis travamentos)")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Cargas em processamento recuperadas com sucesso"),
        @ApiResponse(responseCode = "401", description = "Não autorizado"),
        @ApiResponse(responseCode = "403", description = "Proibido - Apenas usuários BACKOFFICE são permitidos")
    })
    public ResponseEntity<List<CargaCotasResponse>> getCargasEmProcessamento() {
        return ResponseEntity.ok(cargaCotasService.findByStatus(StatusCarga.EM_PROCESSAMENTO));
    }
    
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('BACKOFFICE')")
    @Operation(summary = "Deletar carga", description = "Deleta uma carga (apenas BACKOFFICE)")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "204", description = "Carga deletada com sucesso"),
        @ApiResponse(responseCode = "404", description = "Carga não encontrada"),
        @ApiResponse(responseCode = "401", description = "Não autorizado"),
        @ApiResponse(responseCode = "403", description = "Proibido - Apenas usuários BACKOFFICE são permitidos")
    })
    public ResponseEntity<Void> deleteCarga(
            @Parameter(description = "ID da carga") @PathVariable UUID id) {
        cargaCotasService.deleteCarga(id);
        return ResponseEntity.noContent().build();
    }
}
