package com.sismop.controller;

import com.sismop.dto.request.AceitarConviteRequest;
import com.sismop.dto.request.UsuarioConvidadoRequest;
import com.sismop.dto.response.MessageResponse;
import com.sismop.dto.response.UsuarioConvidadoResponse;
import com.sismop.service.UsuarioConvidadoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/v1/usuarios-convidados")
@Tag(name = "Usuários Convidados", description = "Gerenciamento de convites de usuários")
public class UsuarioConvidadoController {
    
    @Autowired
    private UsuarioConvidadoService usuarioConvidadoService;
    
    @PostMapping
    @Operation(summary = "Criar convite para novo usuário")
    @PreAuthorize("hasAnyRole('BACKOFFICE', 'CLIENTE')")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<?> createConvite(@Valid @RequestBody UsuarioConvidadoRequest request) {
        try {
            UsuarioConvidadoResponse response = usuarioConvidadoService.create(request);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }
    
    @GetMapping("/meus-convites")
    @Operation(summary = "Listar convites do cliente logado")
    @PreAuthorize("hasRole('CLIENTE')")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<?> getMeusConvites() {
        try {
            List<UsuarioConvidadoResponse> convites = usuarioConvidadoService.findByCurrentCliente();
            return ResponseEntity.ok(convites);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }
    
    @GetMapping
    @Operation(summary = "Listar todos os convites")
    @PreAuthorize("hasRole('BACKOFFICE')")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<List<UsuarioConvidadoResponse>> listAll() {
        return ResponseEntity.ok(usuarioConvidadoService.findAll());
    }
    
    @GetMapping("/{id}")
    @Operation(summary = "Buscar convite por ID")
    @PreAuthorize("hasRole('BACKOFFICE')")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<?> findById(@PathVariable UUID id) {
        return usuarioConvidadoService.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @GetMapping("/cliente/{clienteId}")
    @Operation(summary = "Listar convites por cliente")
    @PreAuthorize("hasRole('BACKOFFICE')")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<List<UsuarioConvidadoResponse>> findByClienteId(@PathVariable UUID clienteId) {
        return ResponseEntity.ok(usuarioConvidadoService.findByClienteId(clienteId));
    }
    
    @DeleteMapping("/{id}")
    @Operation(summary = "Deletar convite")
    @PreAuthorize("hasRole('BACKOFFICE')")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<?> delete(@PathVariable UUID id) {
        try {
            usuarioConvidadoService.delete(id);
            return ResponseEntity.ok(new MessageResponse("Convite deletado com sucesso"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }
    
    @PostMapping("/aceitar")
    @Operation(summary = "Aceitar convite e definir senha (público)")
    public ResponseEntity<?> aceitarConvite(@Valid @RequestBody AceitarConviteRequest request) {
        try {
            // Validar se as senhas coincidem
            if (!request.getSenha().equals(request.getConfirmacaoSenha())) {
                return ResponseEntity.badRequest().body(new MessageResponse("As senhas não coincidem"));
            }
            
            UsuarioConvidadoResponse response = usuarioConvidadoService.aceitarConvite(
                request.getToken(),
                request.getSenha()
            );
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new MessageResponse("Erro ao aceitar convite: " + e.getMessage()));
        }
    }
}

