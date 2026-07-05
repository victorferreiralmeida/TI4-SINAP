package com.sismop.controller;

import com.sismop.domain.entity.ClienteUsuario;
import com.sismop.domain.entity.Usuario;
import com.sismop.dto.response.MessageResponse;
import com.sismop.repository.ClienteRepository;
import com.sismop.repository.ClienteUsuarioRepository;
import com.sismop.repository.UsuarioRepository;
import com.sismop.service.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/v1/cliente-usuarios")
@Tag(name = "Cliente Usuários", description = "Gerenciamento de usuários do cliente")
public class ClienteUsuarioController {
    
    @Autowired
    private ClienteUsuarioRepository clienteUsuarioRepository;
    
    @Autowired
    private UsuarioRepository usuarioRepository;
    
    @Autowired
    private ClienteRepository clienteRepository;
    
    @GetMapping("/meus-usuarios")
    @Operation(summary = "Listar usuários do cliente logado")
    @PreAuthorize("hasRole('CLIENTE')")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<?> getMeusUsuarios() {
        try {
            Usuario currentUser = getCurrentUser();
            if (currentUser == null) {
                return ResponseEntity.badRequest().body(new MessageResponse("Usuário não autenticado"));
            }
            
            UUID clienteId = getClienteIdByUsuario(currentUser.getId());
            if (clienteId == null) {
                return ResponseEntity.badRequest().body(new MessageResponse("Usuário não está vinculado a nenhum cliente"));
            }
            
            // Retornar TODOS os usuários (ativos e inativos)
            List<ClienteUsuario> clienteUsuarios = clienteUsuarioRepository.findByClienteId(clienteId);
            
            // Mapear para uma resposta simplificada
            var usuarios = clienteUsuarios.stream().map(cu -> {
                var usuario = cu.getUsuario();
                return new UsuarioSimplificado(
                    usuario.getId(),
                    usuario.getNome(),
                    usuario.getEmail(),
                    usuario.getTelefone(),
                    cu.getDataVinculo(),
                    cu.getAtivo()
                );
            }).collect(Collectors.toList());
            
            return ResponseEntity.ok(usuarios);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new MessageResponse("Erro ao listar usuários: " + e.getMessage()));
        }
    }
    
    @GetMapping("/meu-cliente")
    @Operation(summary = "Obter informações do cliente logado")
    @PreAuthorize("hasRole('CLIENTE')")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<?> getMeuCliente() {
        try {
            Usuario currentUser = getCurrentUser();
            if (currentUser == null) {
                return ResponseEntity.badRequest().body(new MessageResponse("Usuário não autenticado"));
            }
            
            List<ClienteUsuario> clienteUsuarios = clienteUsuarioRepository.findByUsuarioIdAndAtivoTrue(currentUser.getId());
            
            if (clienteUsuarios.isEmpty()) {
                return ResponseEntity.badRequest().body(new MessageResponse("Usuário não está vinculado a nenhum cliente"));
            }
            
            var cliente = clienteUsuarios.get(0).getCliente();
            return ResponseEntity.ok(new ClienteSimplificado(
                cliente.getId(),
                cliente.getRazaoSocial(),
                cliente.getCnpj()
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new MessageResponse("Erro ao obter cliente: " + e.getMessage()));
        }
    }
    
    @PostMapping("/vincular-meu-cliente")
    @Operation(summary = "Vincular usuário CLIENTE ao primeiro cliente disponível (temporário)")
    @PreAuthorize("hasRole('CLIENTE')")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<?> vincularMeuCliente() {
        try {
            Usuario currentUser = getCurrentUser();
            if (currentUser == null) {
                return ResponseEntity.badRequest().body(new MessageResponse("Usuário não autenticado"));
            }
            
            // Verificar se já está vinculado
            List<ClienteUsuario> vinculosExistentes = clienteUsuarioRepository.findByUsuarioIdAndAtivoTrue(currentUser.getId());
            if (!vinculosExistentes.isEmpty()) {
                var cliente = vinculosExistentes.get(0).getCliente();
                return ResponseEntity.ok(new MessageResponse("Usuário já está vinculado ao cliente: " + cliente.getRazaoSocial()));
            }
            
            // Buscar primeiro cliente disponível
            var clientes = clienteRepository.findAll();
            if (clientes.isEmpty()) {
                return ResponseEntity.badRequest().body(new MessageResponse("Nenhum cliente cadastrado no sistema"));
            }
            
            // Vincular ao primeiro cliente
            var cliente = clientes.get(0);
            ClienteUsuario novoVinculo = new ClienteUsuario(cliente, currentUser, LocalDate.now());
            clienteUsuarioRepository.save(novoVinculo);
            
            return ResponseEntity.ok(new MessageResponse("Usuário vinculado ao cliente: " + cliente.getRazaoSocial()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new MessageResponse("Erro ao vincular cliente: " + e.getMessage()));
        }
    }
    
    @PutMapping("/usuarios/{usuarioId}/ativar")
    @Operation(summary = "Ativar ou desativar um usuário do cliente")
    @PreAuthorize("hasRole('CLIENTE')")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<?> alterarStatusUsuario(@PathVariable UUID usuarioId, @RequestParam Boolean ativo) {
        try {
            Usuario currentUser = getCurrentUser();
            if (currentUser == null) {
                return ResponseEntity.badRequest().body(new MessageResponse("Usuário não autenticado"));
            }
            
            // Verificar se o usuário está tentando desativar a si mesmo
            if (currentUser.getId().equals(usuarioId) && !ativo) {
                return ResponseEntity.badRequest().body(new MessageResponse("Você não pode desativar a si mesmo"));
            }
            
            UUID clienteId = getClienteIdByUsuario(currentUser.getId());
            if (clienteId == null) {
                return ResponseEntity.badRequest().body(new MessageResponse("Usuário não está vinculado a nenhum cliente"));
            }
            
            // Buscar o vínculo entre o cliente e o usuário
            var clienteUsuario = clienteUsuarioRepository.findByClienteIdAndUsuarioId(clienteId, usuarioId)
                    .orElseThrow(() -> new IllegalArgumentException("Usuário não encontrado ou não pertence a este cliente"));
            
            // Verificar se o usuário pertence ao mesmo cliente do usuário logado
            if (!clienteUsuario.getCliente().getId().equals(clienteId)) {
                return ResponseEntity.badRequest().body(new MessageResponse("Usuário não pertence a este cliente"));
            }
            
            // Atualizar status
            clienteUsuario.setAtivo(ativo);
            clienteUsuarioRepository.save(clienteUsuario);
            
            String mensagem = ativo ? "Usuário ativado com sucesso" : "Usuário desativado com sucesso";
            return ResponseEntity.ok(new MessageResponse(mensagem));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new MessageResponse("Erro ao alterar status do usuário: " + e.getMessage()));
        }
    }
    
    private Usuario getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() instanceof UserPrincipal) {
            UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
            return usuarioRepository.findByEmail(userPrincipal.getEmail()).orElse(null);
        }
        return null;
    }
    
    private UUID getClienteIdByUsuario(UUID usuarioId) {
        return clienteUsuarioRepository.findByUsuarioId(usuarioId)
                .stream()
                .findFirst()
                .map(cu -> cu.getCliente().getId())
                .orElse(null);
    }
    
    // Classes internas para resposta simplificada
    public static class UsuarioSimplificado {
        public UUID id;
        public String nome;
        public String email;
        public String telefone;
        public java.time.LocalDate dataVinculo;
        public Boolean ativo;
        
        public UsuarioSimplificado(UUID id, String nome, String email, String telefone, 
                                  java.time.LocalDate dataVinculo, Boolean ativo) {
            this.id = id;
            this.nome = nome;
            this.email = email;
            this.telefone = telefone;
            this.dataVinculo = dataVinculo;
            this.ativo = ativo;
        }
    }
    
    public static class ClienteSimplificado {
        public UUID id;
        public String razaoSocial;
        public String cnpj;
        
        public ClienteSimplificado(UUID id, String razaoSocial, String cnpj) {
            this.id = id;
            this.razaoSocial = razaoSocial;
            this.cnpj = cnpj;
        }
    }
}
