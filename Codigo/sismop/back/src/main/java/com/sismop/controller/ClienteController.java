package com.sismop.controller;

import com.sismop.domain.entity.ContaBancaria;
import com.sismop.dto.request.ClienteRequest;
import com.sismop.dto.request.UsuarioConvidadoRequest;
import com.sismop.dto.response.*;
import com.sismop.repository.*;
import com.sismop.service.ClienteService;
import com.sismop.service.UsuarioConvidadoService;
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
@RequestMapping("/api/v1/clientes")
@Tag(name = "Cliente", description = "API de gerenciamento de clientes")
@SecurityRequirement(name = "bearerAuth")
public class ClienteController {
    
    @Autowired
    private ClienteService clienteService;
    
    @Autowired
    private UsuarioConvidadoService usuarioConvidadoService;
    
    @Autowired
    private ContaBancariaRepository contaBancariaRepository;
    
    @Autowired
    private ClienteUsuarioRepository clienteUsuarioRepository;
    
    @Autowired
    private MovimentoBancarioRepository movimentoBancarioRepository;
    
    @GetMapping
    @Operation(summary = "Obter todos os clientes", description = "Recupera todos os clientes com suporte à paginação, ordenação e filtros")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Clientes recuperados com sucesso"),
        @ApiResponse(responseCode = "401", description = "Não autorizado"),
        @ApiResponse(responseCode = "403", description = "Proibido - Apenas usuários BACKOFFICE são permitidos")
    })
    public ResponseEntity<Page<ClienteResponse>> getAllClientes(
            @Parameter(description = "Número da página (inicia em 0)")
            @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Tamanho da página")
            @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "Campo de ordenação")
            @RequestParam(defaultValue = "razaoSocial") String sortBy,
            @Parameter(description = "Direção da ordenação (asc/desc)")
            @RequestParam(defaultValue = "asc") String sortDir,
            @Parameter(description = "Termo de busca (pesquisa em razaoSocial, cnpj, inscricaoEstadual)")
            @RequestParam(required = false) String search) {
        
        Sort sort = sortDir.equalsIgnoreCase("desc") ? 
            Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<ClienteResponse> clientes;
        
        if (search != null && !search.trim().isEmpty()) {
            clientes = clienteService.searchClientes(search, pageable);
        } else {
            clientes = clienteService.findAll(pageable);
        }
        
        return ResponseEntity.ok(clientes);
    }
    
    @GetMapping("/all")
    @Operation(summary = "Obter todos os clientes sem paginação", description = "Recupera todos os clientes sem paginação")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Clientes recuperados com sucesso"),
        @ApiResponse(responseCode = "401", description = "Não autorizado"),
        @ApiResponse(responseCode = "403", description = "Proibido - Apenas usuários BACKOFFICE são permitidos")
    })
    public ResponseEntity<List<ClienteResponse>> getAllClientesList() {
        List<ClienteResponse> clientes = clienteService.findAll();
        return ResponseEntity.ok(clientes);
    }
    
    @GetMapping("/{id}")
    @Operation(summary = "Obter cliente por ID", description = "Recupera um cliente específico pelo seu ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Cliente recuperado com sucesso"),
        @ApiResponse(responseCode = "404", description = "Cliente não encontrado"),
        @ApiResponse(responseCode = "401", description = "Não autorizado"),
        @ApiResponse(responseCode = "403", description = "Proibido - Apenas usuários BACKOFFICE são permitidos")
    })
    public ResponseEntity<ClienteResponse> getClienteById(
            @Parameter(description = "ID do cliente") @PathVariable UUID id) {
        
        return clienteService.findById(id)
                .map(cliente -> ResponseEntity.ok(cliente))
                .orElse(ResponseEntity.notFound().build());
    }
    
    @GetMapping("/cnpj/{cnpj}")
    @Operation(summary = "Obter cliente por CNPJ", description = "Recupera um cliente específico pelo seu CNPJ")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Cliente recuperado com sucesso"),
        @ApiResponse(responseCode = "404", description = "Cliente não encontrado"),
        @ApiResponse(responseCode = "401", description = "Não autorizado"),
        @ApiResponse(responseCode = "403", description = "Proibido - Apenas usuários BACKOFFICE são permitidos")
    })
    public ResponseEntity<ClienteResponse> getClienteByCnpj(
            @Parameter(description = "CNPJ do cliente") @PathVariable String cnpj) {
        
        return clienteService.findByCnpj(cnpj)
                .map(cliente -> ResponseEntity.ok(cliente))
                .orElse(ResponseEntity.notFound().build());
    }
    
    @GetMapping("/search")
    @Operation(summary = "Buscar clientes por nome", description = "Busca clientes pela razão social")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Clientes recuperados com sucesso"),
        @ApiResponse(responseCode = "401", description = "Não autorizado"),
        @ApiResponse(responseCode = "403", description = "Proibido - Apenas usuários BACKOFFICE são permitidos")
    })
    public ResponseEntity<List<ClienteResponse>> searchClientesByName(
            @Parameter(description = "Termo de busca para razão social") 
            @RequestParam String razaoSocial) {
        
        List<ClienteResponse> clientes = clienteService.findByRazaoSocialContaining(razaoSocial);
        return ResponseEntity.ok(clientes);
    }
    
    @PostMapping
    @PreAuthorize("hasRole('BACKOFFICE')")
    @Operation(summary = "Criar novo cliente", description = "Cria um novo cliente")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Cliente criado com sucesso"),
        @ApiResponse(responseCode = "400", description = "Dados inválidos ou CNPJ já existe"),
        @ApiResponse(responseCode = "401", description = "Não autorizado"),
        @ApiResponse(responseCode = "403", description = "Proibido - Apenas usuários BACKOFFICE são permitidos")
    })
    public ResponseEntity<?> createCliente(@Valid @RequestBody ClienteRequest request) {
        try {
            ClienteResponse cliente = clienteService.create(request);
            return ResponseEntity.status(HttpStatus.CREATED).body(cliente);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(new MessageResponse("Erro: " + e.getMessage()));
        }
    }
    
    
    @PutMapping("/{id}")
    @Operation(summary = "Atualizar cliente", description = "Atualiza um cliente existente")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Cliente atualizado com sucesso"),
        @ApiResponse(responseCode = "400", description = "Dados inválidos ou CNPJ já existe"),
        @ApiResponse(responseCode = "404", description = "Cliente não encontrado"),
        @ApiResponse(responseCode = "401", description = "Não autorizado"),
        @ApiResponse(responseCode = "403", description = "Proibido - Apenas usuários BACKOFFICE são permitidos")
    })
    public ResponseEntity<?> updateCliente(
            @Parameter(description = "ID do cliente") @PathVariable UUID id,
            @Valid @RequestBody ClienteRequest request) {
        
        try {
            ClienteResponse cliente = clienteService.update(id, request);
            return ResponseEntity.ok(cliente);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(new MessageResponse("Erro: " + e.getMessage()));
        }
    }
    
    @DeleteMapping("/{id}")
    @Operation(summary = "Excluir cliente", description = "Exclui um cliente pelo ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Cliente excluído com sucesso"),
        @ApiResponse(responseCode = "404", description = "Cliente não encontrado"),
        @ApiResponse(responseCode = "401", description = "Não autorizado"),
        @ApiResponse(responseCode = "403", description = "Proibido - Apenas usuários BACKOFFICE são permitidos")
    })
    public ResponseEntity<?> deleteCliente(
            @Parameter(description = "ID do cliente") @PathVariable UUID id) {
        
        try {
            clienteService.delete(id);
            return ResponseEntity.ok(new MessageResponse("Cliente excluído com sucesso!"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(new MessageResponse("Erro: " + e.getMessage()));
        }
    }
    
    @GetMapping("/{id}/exists")
    @Operation(summary = "Verificar se cliente existe", description = "Verifica se um cliente existe pelo ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Verificação concluída"),
        @ApiResponse(responseCode = "401", description = "Não autorizado"),
        @ApiResponse(responseCode = "403", description = "Proibido - Apenas usuários BACKOFFICE são permitidos")
    })
    public ResponseEntity<Boolean> clienteExists(
            @Parameter(description = "ID do cliente") @PathVariable UUID id) {
        
        boolean exists = clienteService.existsById(id);
        return ResponseEntity.ok(exists);
    }
    
    @GetMapping("/cnpj/{cnpj}/exists")
    @Operation(summary = "Verificar se CNPJ existe", description = "Verifica se um CNPJ já está cadastrado")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Verificação concluída"),
        @ApiResponse(responseCode = "401", description = "Não autorizado"),
        @ApiResponse(responseCode = "403", description = "Proibido - Apenas usuários BACKOFFICE são permitidos")
    })
    public ResponseEntity<Boolean> cnpjExists(
            @Parameter(description = "CNPJ do cliente") @PathVariable String cnpj) {
        
        boolean exists = clienteService.existsByCnpj(cnpj);
        return ResponseEntity.ok(exists);
    }
    
    @PostMapping("/{id}/usuarios-convidados")
    @Operation(summary = "Convidar novo usuário para o cliente", description = "Cria um novo usuário convidado para o cliente")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Usuário convidado criado com sucesso"),
        @ApiResponse(responseCode = "400", description = "Dados inválidos ou email já existe"),
        @ApiResponse(responseCode = "404", description = "Cliente não encontrado"),
        @ApiResponse(responseCode = "401", description = "Não autorizado"),
        @ApiResponse(responseCode = "403", description = "Proibido - Apenas usuários BACKOFFICE são permitidos")
    })
    public ResponseEntity<?> convidarUsuario(
            @Parameter(description = "ID do cliente") @PathVariable UUID id,
            @Valid @RequestBody UsuarioConvidadoRequest request) {
        
        try {
            request.setClienteId(id);
            UsuarioConvidadoResponse usuarioConvidado = usuarioConvidadoService.create(request);
            return ResponseEntity.status(HttpStatus.CREATED).body(usuarioConvidado);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(new MessageResponse("Erro: " + e.getMessage()));
        }
    }
    
    @GetMapping("/{id}/usuarios-convidados")
    @Operation(summary = "Listar usuários convidados do cliente", description = "Recupera todos os usuários convidados de um cliente")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Usuários convidados recuperados com sucesso"),
        @ApiResponse(responseCode = "404", description = "Cliente não encontrado"),
        @ApiResponse(responseCode = "401", description = "Não autorizado"),
        @ApiResponse(responseCode = "403", description = "Proibido - Apenas usuários BACKOFFICE são permitidos")
    })
    public ResponseEntity<List<UsuarioConvidadoResponse>> listarUsuariosConvidados(
            @Parameter(description = "ID do cliente") @PathVariable UUID id) {
        
        List<UsuarioConvidadoResponse> usuariosConvidados = usuarioConvidadoService.findByClienteId(id);
        return ResponseEntity.ok(usuariosConvidados);
    }
    
    
    @GetMapping("/{id}/contas")
    @Operation(summary = "Listar contas bancárias do cliente", description = "Recupera todas as contas bancárias de um cliente")
    public ResponseEntity<List<ContaBancariaResponse>> listarContas(@PathVariable UUID id) {
        // Usar query que carrega relacionamentos necessários para categorização
        List<ContaBancariaResponse> contas = contaBancariaRepository.findByClienteIdWithCategoria(id)
            .stream()
            .map(conta -> {
                ContaBancariaResponse response = new ContaBancariaResponse(conta);
                // Calcular saldo da conta
                java.math.BigDecimal saldo = movimentoBancarioRepository.calcularSaldoAtePeriodo(
                    conta.getId(), 
                    java.time.LocalDateTime.now()
                );
                response.setSaldo(saldo != null ? saldo : java.math.BigDecimal.ZERO);
                return response;
            })
            .toList();
        return ResponseEntity.ok(contas);
    }
    
    @PutMapping("/{clienteId}/contas/{contaId}/categoria")
    @Operation(summary = "Atualizar categoria da conta", description = "Atualiza a categoria de uma conta bancária do cliente")
    @PreAuthorize("hasRole('BACKOFFICE')")
    public ResponseEntity<?> atualizarCategoriaConta(
            @PathVariable UUID clienteId,
            @PathVariable UUID contaId,
            @Valid @RequestBody com.sismop.dto.request.AtualizarCategoriaContaRequest request) {
        
        return contaBancariaRepository.findById(contaId)
            .filter(conta -> conta.getCliente().getId().equals(clienteId))
            .map(conta -> {
                conta.setCategoria(request.getCategoria());
                ContaBancaria contaAtualizada = contaBancariaRepository.save(conta);
                ContaBancariaResponse response = new ContaBancariaResponse(contaAtualizada);
                // Calcular saldo
                java.math.BigDecimal saldo = movimentoBancarioRepository.calcularSaldoAtePeriodo(
                    contaAtualizada.getId(), 
                    java.time.LocalDateTime.now()
                );
                response.setSaldo(saldo != null ? saldo : java.math.BigDecimal.ZERO);
                return ResponseEntity.ok(response);
            })
            .orElse(ResponseEntity.notFound().build());
    }
    
    
    @GetMapping("/{id}/usuarios")
    @Operation(summary = "Listar usuários vinculados ao cliente", description = "Recupera todos os usuários com acesso ao cliente")
    public ResponseEntity<List<ClienteUsuarioResponse>> listarUsuarios(@PathVariable UUID id) {
        List<ClienteUsuarioResponse> usuarios = clienteUsuarioRepository.findByClienteId(id)
            .stream()
            .map(ClienteUsuarioResponse::new)
            .toList();
        return ResponseEntity.ok(usuarios);
    }
    
    
    @GetMapping("/{id}/movimentos-recentes")
    @Operation(summary = "Listar movimentos recentes do cliente", description = "Recupera os movimentos bancários mais recentes das contas do cliente")
    public ResponseEntity<List<MovimentoBancarioResponse>> listarMovimentosRecentes(
            @PathVariable UUID id,
            @RequestParam(defaultValue = "10") int limit) {
        
        List<UUID> contaIds = contaBancariaRepository.findByClienteId(id)
            .stream()
            .map(conta -> conta.getId())
            .toList();
        
        if (contaIds.isEmpty()) {
            return ResponseEntity.ok(List.of());
        }
        
        // Buscar movimentos das contas do cliente
        List<MovimentoBancarioResponse> movimentos = movimentoBancarioRepository.findAll()
            .stream()
            .filter(mov -> contaIds.contains(mov.getConta().getId()))
            .sorted((m1, m2) -> m2.getDataHora().compareTo(m1.getDataHora()))
            .limit(limit)
            .map(MovimentoBancarioResponse::new)
            .toList();
        
        return ResponseEntity.ok(movimentos);
    }
    
    
    @GetMapping("/{id}/detalhes")
    @Operation(summary = "Obter detalhes completos do cliente", description = "Recupera informações completas do cliente com estatísticas")
    public ResponseEntity<?> getDetalhesCliente(@PathVariable UUID id) {
        return clienteService.findById(id)
            .map(cliente -> {
                // Buscar estatísticas
                long totalContas = contaBancariaRepository.findByClienteId(id).size();
                long contasAtivas = contaBancariaRepository.findByClienteIdAndAtiva(id, true).size();
                long totalUsuarios = clienteUsuarioRepository.findByClienteId(id).size();
                
                List<UUID> contaIds = contaBancariaRepository.findByClienteId(id)
                    .stream()
                    .map(conta -> conta.getId())
                    .toList();
                
                long totalMovimentos = movimentoBancarioRepository.findAll()
                    .stream()
                    .filter(mov -> contaIds.contains(mov.getConta().getId()))
                    .count();
                
                // Calcular movimentos últimos 30 dias
                java.time.LocalDateTime dataLimite = java.time.LocalDateTime.now().minusDays(30);
                long movimentosRecentes = movimentoBancarioRepository.findAll()
                    .stream()
                    .filter(mov -> contaIds.contains(mov.getConta().getId()))
                    .filter(mov -> mov.getDataHora().isAfter(dataLimite))
                    .count();
                
                // Calcular patrimônio líquido (soma dos saldos de todas as contas)
                java.math.BigDecimal patrimonioLiquido = contaBancariaRepository.findByClienteId(id)
                    .stream()
                    .map(conta -> {
                        java.math.BigDecimal saldo = movimentoBancarioRepository.calcularSaldoAtePeriodo(
                            conta.getId(), 
                            java.time.LocalDateTime.now()
                        );
                        return saldo != null ? saldo : java.math.BigDecimal.ZERO;
                    })
                    .reduce(java.math.BigDecimal.ZERO, java.math.BigDecimal::add);
                
                // Criar overview
                ClienteDetalhesResponse.OverviewData overview = new ClienteDetalhesResponse.OverviewData();
                overview.setTotalContas(totalContas);
                overview.setContasAtivas(contasAtivas);
                overview.setTotalUsuarios(totalUsuarios);
                overview.setTotalMovimentos(totalMovimentos);
                overview.setSaldoTotal(patrimonioLiquido);
                overview.setMovimentosUltimos30Dias(movimentosRecentes);
                
                ClienteDetalhesResponse response = new ClienteDetalhesResponse(cliente, overview);
                return ResponseEntity.ok(response);
            })
            .orElse(ResponseEntity.notFound().build());
    }
}
