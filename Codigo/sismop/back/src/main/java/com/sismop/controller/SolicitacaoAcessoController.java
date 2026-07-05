package com.sismop.controller;

import com.sismop.domain.enums.StatusSolicitacao;
import com.sismop.dto.request.SolicitacaoAcessoRequest;
import com.sismop.dto.response.MessageResponse;
import com.sismop.dto.response.SolicitacaoAcessoResponse;
import com.sismop.service.SolicitacaoAcessoService;
import io.swagger.v3.oas.annotations.Operation;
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

import java.util.UUID;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/v1/solicitacoes-acesso")
@Tag(name = "Solicitações de Acesso", description = "API para gerenciamento de solicitações de acesso ao sistema")
public class SolicitacaoAcessoController {
    
    @Autowired
    private SolicitacaoAcessoService solicitacaoAcessoService;
    
    /**
     * Endpoint público para criação de solicitação de acesso
     */
    @PostMapping
    @Operation(summary = "Criar nova solicitação de acesso (público)")
    public ResponseEntity<?> criar(@Valid @RequestBody SolicitacaoAcessoRequest request) {
        try {
            SolicitacaoAcessoResponse response = solicitacaoAcessoService.criar(request);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new MessageResponse("Erro ao processar solicitação: " + e.getMessage()));
        }
    }
    
    @GetMapping
    @Operation(summary = "Listar todas as solicitações com paginação")
    @PreAuthorize("hasRole('BACKOFFICE')")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<Page<SolicitacaoAcessoResponse>> listarTodas(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "dataSolicitacao") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) StatusSolicitacao status) {
        
        Sort sort = sortDir.equalsIgnoreCase("desc") ? 
                Sort.by(sortBy).descending() : 
                Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        Page<SolicitacaoAcessoResponse> solicitacoes;
        
        if (search != null && !search.trim().isEmpty() && status != null) {
            solicitacoes = solicitacaoAcessoService.searchByStatus(status, search, pageable);
        } else if (search != null && !search.trim().isEmpty()) {
            solicitacoes = solicitacaoAcessoService.search(search, pageable);
        } else if (status != null) {
            solicitacoes = solicitacaoAcessoService.findByStatus(status, pageable);
        } else {
            solicitacoes = solicitacaoAcessoService.findAll(pageable);
        }
        
        return ResponseEntity.ok(solicitacoes);
    }
    
    @GetMapping("/{id}")
    @Operation(summary = "Buscar solicitação por ID")
    @PreAuthorize("hasRole('BACKOFFICE')")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<?> buscarPorId(@PathVariable UUID id) {
        return solicitacaoAcessoService.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @PutMapping("/{id}/aprovar")
    @Operation(summary = "Aprovar solicitação de acesso")
    @PreAuthorize("hasRole('BACKOFFICE')")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<?> aprovar(@PathVariable UUID id) {
        try {
            SolicitacaoAcessoResponse response = solicitacaoAcessoService.aprovar(id);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }
    
    @PutMapping("/{id}/rejeitar")
    @Operation(summary = "Rejeitar solicitação de acesso")
    @PreAuthorize("hasRole('BACKOFFICE')")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<?> rejeitar(
            @PathVariable UUID id,
            @RequestParam(required = false) String motivo) {
        try {
            SolicitacaoAcessoResponse response = solicitacaoAcessoService.rejeitar(id, motivo);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }
    
    @DeleteMapping("/{id}")
    @Operation(summary = "Deletar solicitação de acesso")
    @PreAuthorize("hasRole('BACKOFFICE')")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<?> deletar(@PathVariable UUID id) {
        try {
            solicitacaoAcessoService.delete(id);
            return ResponseEntity.ok(new MessageResponse("Solicitação deletada com sucesso"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }
    
    @GetMapping("/count")
    @Operation(summary = "Contar solicitações por status")
    @PreAuthorize("hasRole('BACKOFFICE')")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<Long> contarPorStatus(@RequestParam StatusSolicitacao status) {
        return ResponseEntity.ok(solicitacaoAcessoService.countByStatus(status));
    }
    
    @PostMapping("/definir-senha")
    @Operation(summary = "Definir senha para solicitação aprovada (público)")
    public ResponseEntity<?> definirSenha(@Valid @RequestBody com.sismop.dto.request.DefinirSenhaRequest request) {
        try {
            // Validar se as senhas coincidem
            if (!request.getSenha().equals(request.getConfirmacaoSenha())) {
                return ResponseEntity.badRequest().body(new MessageResponse("As senhas não coincidem"));
            }
            
            SolicitacaoAcessoResponse response = solicitacaoAcessoService.definirSenha(request.getToken(), request.getSenha());
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new MessageResponse("Erro ao definir senha: " + e.getMessage()));
        }
    }
}

