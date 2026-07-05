package com.sismop.controller;

import com.sismop.domain.enums.StatusUsuario;
import com.sismop.domain.enums.TipoUsuario;
import com.sismop.dto.request.UsuarioCreateRequest;
import com.sismop.dto.request.VincularUsuarioClienteRequest;
import com.sismop.dto.response.ClienteUsuarioResponse;
import com.sismop.dto.response.MessageResponse;
import com.sismop.dto.response.UsuarioResponse;
import com.sismop.service.ClienteUsuarioService;
import com.sismop.service.UsuarioService;
import com.sismop.service.UserPrincipal;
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
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/v1/usuarios")
@Tag(name = "Usuário", description = "API de gerenciamento de usuários")
@SecurityRequirement(name = "bearerAuth")
public class UsuarioController {
    
    @Autowired
    private UsuarioService usuarioService;
    
    @Autowired
    private ClienteUsuarioService clienteUsuarioService;
    
    @GetMapping("/me")
    @Operation(summary = "Obter dados do usuário logado", description = "Recupera as informações do usuário autenticado")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Dados do usuário recuperados com sucesso"),
        @ApiResponse(responseCode = "401", description = "Não autorizado"),
        @ApiResponse(responseCode = "404", description = "Usuário não encontrado")
    })
    public ResponseEntity<?> getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        
        if (authentication != null && authentication.getPrincipal() instanceof UserPrincipal) {
            UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
            
            return usuarioService.findByEmail(userPrincipal.getEmail())
                    .map(usuario -> ResponseEntity.ok(usuario))
                    .orElse(ResponseEntity.notFound().build());
        }
        
        return ResponseEntity.badRequest()
                .body(new MessageResponse("Erro: Usuário não autenticado"));
    }
    
    @PreAuthorize("hasRole('BACKOFFICE')")
    @PostMapping
    @Operation(summary = "Criar usuário", description = "Cria um novo usuário (apenas BACKOFFICE)")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Usuário criado com sucesso"),
        @ApiResponse(responseCode = "400", description = "Dados inválidos ou email já cadastrado"),
        @ApiResponse(responseCode = "401", description = "Não autorizado"),
        @ApiResponse(responseCode = "403", description = "Proibido - Apenas usuários BACKOFFICE são permitidos")
    })
    public ResponseEntity<?> createUsuario(@Valid @RequestBody UsuarioCreateRequest request) {
        try {
            UsuarioResponse response = usuarioService.createUser(request);
            return ResponseEntity.status(201).body(response);
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(new MessageResponse(ex.getMessage()));
        }
    }
    
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('BACKOFFICE')")
    @Operation(summary = "Obter usuário por ID", description = "Recupera um usuário específico pelo seu ID (apenas BACKOFFICE)")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Usuário recuperado com sucesso"),
        @ApiResponse(responseCode = "404", description = "Usuário não encontrado"),
        @ApiResponse(responseCode = "401", description = "Não autorizado"),
        @ApiResponse(responseCode = "403", description = "Proibido - Apenas usuários BACKOFFICE são permitidos")
    })
    public ResponseEntity<UsuarioResponse> getUsuarioById(
            @Parameter(description = "ID do usuário") @PathVariable UUID id) {
        
        return usuarioService.findById(id)
                .map(usuario -> ResponseEntity.ok(usuario))
                .orElse(ResponseEntity.notFound().build());
    }
    
    @GetMapping("/email/{email}")
    @PreAuthorize("hasRole('BACKOFFICE')")
    @Operation(summary = "Obter usuário por email", description = "Recupera um usuário específico pelo seu email (apenas BACKOFFICE)")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Usuário recuperado com sucesso"),
        @ApiResponse(responseCode = "404", description = "Usuário não encontrado"),
        @ApiResponse(responseCode = "401", description = "Não autorizado"),
        @ApiResponse(responseCode = "403", description = "Proibido - Apenas usuários BACKOFFICE são permitidos")
    })
    public ResponseEntity<UsuarioResponse> getUsuarioByEmail(
            @Parameter(description = "Email do usuário") @PathVariable String email) {
        
        return usuarioService.findByEmail(email)
                .map(usuario -> ResponseEntity.ok(usuario))
                .orElse(ResponseEntity.notFound().build());
    }
    
    @GetMapping
    @PreAuthorize("hasRole('BACKOFFICE')")
    @Operation(summary = "Listar todos os usuários", description = "Recupera todos os usuários com paginação, ordenação e filtros (apenas BACKOFFICE)")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Usuários recuperados com sucesso"),
        @ApiResponse(responseCode = "401", description = "Não autorizado"),
        @ApiResponse(responseCode = "403", description = "Proibido - Apenas usuários BACKOFFICE são permitidos")
    })
    public ResponseEntity<Page<UsuarioResponse>> getAllUsuarios(
            @Parameter(description = "Número da página (inicia em 0)")
            @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Tamanho da página")
            @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "Campo de ordenação")
            @RequestParam(defaultValue = "nome") String sortBy,
            @Parameter(description = "Direção da ordenação (asc/desc)")
            @RequestParam(defaultValue = "asc") String sortDir,
            @Parameter(description = "Termo de busca (pesquisa em nome, email, tipo)")
            @RequestParam(required = false) String search) {
        
        Sort sort = sortDir.equalsIgnoreCase("desc") ? 
            Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<UsuarioResponse> usuarios;
        
        if (search != null && !search.trim().isEmpty()) {
            usuarios = usuarioService.searchUsuarios(search, pageable);
        } else {
            usuarios = usuarioService.findAll(pageable);
        }
        
        return ResponseEntity.ok(usuarios);
    }
    
    
    @GetMapping("/search")
    @PreAuthorize("hasRole('BACKOFFICE')")
    @Operation(summary = "Buscar usuários por nome", description = "Busca usuários pelo nome (apenas BACKOFFICE)")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Usuários recuperados com sucesso"),
        @ApiResponse(responseCode = "401", description = "Não autorizado"),
        @ApiResponse(responseCode = "403", description = "Proibido - Apenas usuários BACKOFFICE são permitidos")
    })
    public ResponseEntity<List<UsuarioResponse>> searchUsuariosByName(
            @Parameter(description = "Termo de busca para nome") 
            @RequestParam String nome) {
        
        List<UsuarioResponse> usuarios = usuarioService.findByNomeContaining(nome);
        return ResponseEntity.ok(usuarios);
    }
    
    @GetMapping("/tipo/{tipo}")
    @PreAuthorize("hasRole('BACKOFFICE')")
    @Operation(summary = "Obter usuários por tipo", description = "Recupera usuários por tipo (CLIENTE/BACKOFFICE)")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Usuários recuperados com sucesso"),
        @ApiResponse(responseCode = "401", description = "Não autorizado"),
        @ApiResponse(responseCode = "403", description = "Proibido - Apenas usuários BACKOFFICE são permitidos")
    })
    public ResponseEntity<List<UsuarioResponse>> getUsuariosByTipo(
            @Parameter(description = "Tipo do usuário (CLIENTE/BACKOFFICE)") 
            @PathVariable TipoUsuario tipo) {
        
        List<UsuarioResponse> usuarios = usuarioService.findByTipo(tipo);
        return ResponseEntity.ok(usuarios);
    }
    
    @GetMapping("/status/{status}")
    @PreAuthorize("hasRole('BACKOFFICE')")
    @Operation(summary = "Obter usuários por status", description = "Recupera usuários por status (ATIVO/INATIVO)")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Usuários recuperados com sucesso"),
        @ApiResponse(responseCode = "401", description = "Não autorizado"),
        @ApiResponse(responseCode = "403", description = "Proibido - Apenas usuários BACKOFFICE são permitidos")
    })
    public ResponseEntity<List<UsuarioResponse>> getUsuariosByStatus(
            @Parameter(description = "Status do usuário (ATIVO/INATIVO)") 
            @PathVariable StatusUsuario status) {
        
        List<UsuarioResponse> usuarios = usuarioService.findByStatus(status);
        return ResponseEntity.ok(usuarios);
    }
    
    @GetMapping("/{id}/exists")
    @PreAuthorize("hasRole('BACKOFFICE')")
    @Operation(summary = "Verificar se usuário existe", description = "Verifica se um usuário existe pelo ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Verificação concluída"),
        @ApiResponse(responseCode = "401", description = "Não autorizado"),
        @ApiResponse(responseCode = "403", description = "Proibido - Apenas usuários BACKOFFICE são permitidos")
    })
    public ResponseEntity<Boolean> usuarioExists(
            @Parameter(description = "ID do usuário") @PathVariable UUID id) {
        
        boolean exists = usuarioService.existsById(id);
        return ResponseEntity.ok(exists);
    }
    
    @GetMapping("/email/{email}/exists")
    @PreAuthorize("hasRole('BACKOFFICE')")
    @Operation(summary = "Verificar se email existe", description = "Verifica se um email já está cadastrado")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Verificação concluída"),
        @ApiResponse(responseCode = "401", description = "Não autorizado"),
        @ApiResponse(responseCode = "403", description = "Proibido - Apenas usuários BACKOFFICE são permitidos")
    })
    public ResponseEntity<Boolean> emailExists(
            @Parameter(description = "Email do usuário") @PathVariable String email) {
        
        boolean exists = usuarioService.existsByEmail(email);
        return ResponseEntity.ok(exists);
    }
    
    @GetMapping("/stats/count")
    @PreAuthorize("hasRole('BACKOFFICE')")
    @Operation(summary = "Estatísticas de usuários", description = "Retorna contadores de usuários por tipo e status")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Estatísticas recuperadas com sucesso"),
        @ApiResponse(responseCode = "401", description = "Não autorizado"),
        @ApiResponse(responseCode = "403", description = "Proibido - Apenas usuários BACKOFFICE são permitidos")
    })
    public ResponseEntity<?> getUserStats() {
        Map<String, Object> stats = new HashMap<>();
        
        stats.put("totalClientesAtivos", usuarioService.countByTipoAndStatus(TipoUsuario.CLIENTE, StatusUsuario.ATIVO));
        stats.put("totalClientesInativos", usuarioService.countByTipoAndStatus(TipoUsuario.CLIENTE, StatusUsuario.INATIVO));
        stats.put("totalBackofficeAtivos", usuarioService.countByTipoAndStatus(TipoUsuario.BACKOFFICE, StatusUsuario.ATIVO));
        stats.put("totalBackofficeInativos", usuarioService.countByTipoAndStatus(TipoUsuario.BACKOFFICE, StatusUsuario.INATIVO));
        
        return ResponseEntity.ok(stats);
    }
    
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('BACKOFFICE')")
    @Operation(summary = "Atualizar usuário", description = "Atualiza um usuário existente (apenas BACKOFFICE)")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Usuário atualizado com sucesso"),
        @ApiResponse(responseCode = "400", description = "Dados inválidos"),
        @ApiResponse(responseCode = "401", description = "Não autorizado"),
        @ApiResponse(responseCode = "403", description = "Proibido - Apenas usuários BACKOFFICE são permitidos"),
        @ApiResponse(responseCode = "404", description = "Usuário não encontrado")
    })
    public ResponseEntity<?> updateUsuario(
            @Parameter(description = "ID do usuário") @PathVariable UUID id,
            @Valid @RequestBody UsuarioCreateRequest request) {
        try {
            UsuarioResponse response = usuarioService.updateUser(id, request);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(new MessageResponse(ex.getMessage()));
        }
    }
    
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('BACKOFFICE')")
    @Operation(summary = "Deletar usuário", description = "Deleta um usuário (apenas BACKOFFICE)")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "204", description = "Usuário deletado com sucesso"),
        @ApiResponse(responseCode = "401", description = "Não autorizado"),
        @ApiResponse(responseCode = "403", description = "Proibido - Apenas usuários BACKOFFICE são permitidos"),
        @ApiResponse(responseCode = "404", description = "Usuário não encontrado")
    })
    public ResponseEntity<?> deleteUsuario(
            @Parameter(description = "ID do usuário") @PathVariable UUID id) {
        try {
            usuarioService.deleteUser(id);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(new MessageResponse(ex.getMessage()));
        }
    }
    
    // ============ Endpoints de Vinculação com Clientes ============
    
    @PostMapping("/vincular-cliente")
    @PreAuthorize("hasRole('BACKOFFICE')")
    @Operation(summary = "Vincular usuário a cliente", description = "Cria um vínculo entre um usuário e um cliente (apenas BACKOFFICE)")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Vínculo criado com sucesso"),
        @ApiResponse(responseCode = "400", description = "Dados inválidos ou vínculo já existe"),
        @ApiResponse(responseCode = "401", description = "Não autorizado"),
        @ApiResponse(responseCode = "403", description = "Proibido - Apenas usuários BACKOFFICE são permitidos"),
        @ApiResponse(responseCode = "404", description = "Usuário ou cliente não encontrado")
    })
    public ResponseEntity<?> vincularUsuarioAoCliente(@Valid @RequestBody VincularUsuarioClienteRequest request) {
        try {
            ClienteUsuarioResponse response = clienteUsuarioService.vincularUsuarioAoCliente(
                    request.getUsuarioId(), 
                    request.getClienteId()
            );
            return ResponseEntity.status(201).body(response);
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(new MessageResponse(ex.getMessage()));
        }
    }
    
    @DeleteMapping("/{usuarioId}/desvincular-cliente/{clienteId}")
    @PreAuthorize("hasRole('BACKOFFICE')")
    @Operation(summary = "Desvincular usuário de cliente", description = "Remove o vínculo entre um usuário e um cliente (apenas BACKOFFICE)")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "204", description = "Vínculo removido com sucesso"),
        @ApiResponse(responseCode = "400", description = "Vínculo não encontrado"),
        @ApiResponse(responseCode = "401", description = "Não autorizado"),
        @ApiResponse(responseCode = "403", description = "Proibido - Apenas usuários BACKOFFICE são permitidos")
    })
    public ResponseEntity<?> desvincularUsuarioDoCliente(
            @Parameter(description = "ID do usuário") @PathVariable UUID usuarioId,
            @Parameter(description = "ID do cliente") @PathVariable UUID clienteId) {
        try {
            clienteUsuarioService.desvincularUsuarioDoCliente(usuarioId, clienteId);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(new MessageResponse(ex.getMessage()));
        }
    }
    
    @GetMapping("/{id}/vinculos")
    @PreAuthorize("hasRole('BACKOFFICE')")
    @Operation(summary = "Listar vínculos do usuário", description = "Recupera todos os clientes vinculados a um usuário (apenas BACKOFFICE)")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Vínculos recuperados com sucesso"),
        @ApiResponse(responseCode = "401", description = "Não autorizado"),
        @ApiResponse(responseCode = "403", description = "Proibido - Apenas usuários BACKOFFICE são permitidos")
    })
    public ResponseEntity<List<ClienteUsuarioResponse>> listarVinculosDoUsuario(
            @Parameter(description = "ID do usuário") @PathVariable UUID id) {
        List<ClienteUsuarioResponse> vinculos = clienteUsuarioService.listarVinculosPorUsuario(id);
        return ResponseEntity.ok(vinculos);
    }
    
    @GetMapping("/{id}/vinculos/count")
    @PreAuthorize("hasRole('BACKOFFICE')")
    @Operation(summary = "Contar vínculos do usuário", description = "Retorna o número de clientes vinculados a um usuário (apenas BACKOFFICE)")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Contagem recuperada com sucesso"),
        @ApiResponse(responseCode = "401", description = "Não autorizado"),
        @ApiResponse(responseCode = "403", description = "Proibido - Apenas usuários BACKOFFICE são permitidos")
    })
    public ResponseEntity<Long> contarVinculosDoUsuario(
            @Parameter(description = "ID do usuário") @PathVariable UUID id) {
        long count = clienteUsuarioService.contarVinculosPorUsuario(id);
        return ResponseEntity.ok(count);
    }
}
