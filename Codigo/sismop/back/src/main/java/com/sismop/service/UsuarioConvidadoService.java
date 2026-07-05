package com.sismop.service;

import com.sismop.domain.entity.Cliente;
import com.sismop.domain.entity.UsuarioConvidado;
import com.sismop.dto.request.UsuarioConvidadoRequest;
import com.sismop.dto.response.UsuarioConvidadoResponse;
import com.sismop.repository.ClienteRepository;
import com.sismop.domain.entity.Usuario;
import com.sismop.domain.enums.TipoUsuario;
import com.sismop.domain.enums.StatusUsuario;
import com.sismop.repository.ClienteUsuarioRepository;
import com.sismop.repository.UsuarioConvidadoRepository;
import com.sismop.repository.UsuarioRepository;
import com.sismop.service.UserPrincipal;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional
public class UsuarioConvidadoService {
    
    @Autowired
    private UsuarioConvidadoRepository usuarioConvidadoRepository;
    
    @Autowired
    private ClienteRepository clienteRepository;
    
    @Autowired
    private UsuarioRepository usuarioRepository;
    
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    @Autowired
    private ClienteUsuarioRepository clienteUsuarioRepository;
    
    public UsuarioConvidadoResponse create(UsuarioConvidadoRequest request) {
        // Verificar se o usuário logado é CLIENTE
        Usuario currentUser = getCurrentUser();
        UUID clienteIdParaUsar;
        
        if (currentUser != null && currentUser.getTipo() == TipoUsuario.CLIENTE) {
            // Cliente só pode convidar para o seu próprio cliente
            UUID clienteDoUsuario = getClienteIdByUsuario(currentUser.getId());
            if (clienteDoUsuario == null) {
                throw new IllegalArgumentException("Usuário não está vinculado a nenhum cliente");
            }
            
            // Se clienteId foi fornecido, verificar se é o mesmo do usuário
            if (request.getClienteId() != null) {
                if (!clienteDoUsuario.equals(request.getClienteId())) {
                    throw new IllegalArgumentException("Você só pode convidar usuários para o seu próprio cliente");
                }
                clienteIdParaUsar = request.getClienteId();
            } else {
                // Se não foi fornecido, usar o cliente do usuário logado
                clienteIdParaUsar = clienteDoUsuario;
            }
        } else {
            // BACKOFFICE precisa fornecer clienteId
            if (request.getClienteId() == null) {
                throw new IllegalArgumentException("ClienteId é obrigatório");
            }
            clienteIdParaUsar = request.getClienteId();
        }
        
        // Verificar se o cliente existe
        Cliente cliente = clienteRepository.findById(clienteIdParaUsar)
                .orElseThrow(() -> new IllegalArgumentException("Cliente não encontrado com id: " + clienteIdParaUsar));
        
        // Verificar se já existe um usuário convidado com este email
        if (usuarioConvidadoRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Já existe um usuário convidado com o email: " + request.getEmail());
        }
        
        // Verificar se já existe usuário com este email
        if (usuarioRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Já existe um usuário cadastrado com este email");
        }
        
        UsuarioConvidado usuarioConvidado = new UsuarioConvidado();
        usuarioConvidado.setCliente(cliente);
        usuarioConvidado.setEmail(request.getEmail());
        usuarioConvidado.setNome(request.getNome());
        usuarioConvidado.setTelefone(request.getTelefone());
        usuarioConvidado.setAceito(false);
        
        // Gerar token de ativação (válido por 7 dias)
        String token = UUID.randomUUID().toString();
        usuarioConvidado.setTokenAtivacao(token);
        usuarioConvidado.setTokenExpiracao(LocalDateTime.now().plusDays(7));
        usuarioConvidado.setSenhaDefinida(false);
        
        UsuarioConvidado saved = usuarioConvidadoRepository.save(usuarioConvidado);
        return new UsuarioConvidadoResponse(saved);
    }
    
    public Optional<UsuarioConvidadoResponse> findById(UUID id) {
        return usuarioConvidadoRepository.findById(id)
                .map(UsuarioConvidadoResponse::new);
    }
    
    public List<UsuarioConvidadoResponse> findByClienteId(UUID clienteId) {
        return usuarioConvidadoRepository.findByClienteId(clienteId)
                .stream()
                .map(UsuarioConvidadoResponse::new)
                .collect(Collectors.toList());
    }
    
    public List<UsuarioConvidadoResponse> findAll() {
        return usuarioConvidadoRepository.findAll()
                .stream()
                .map(UsuarioConvidadoResponse::new)
                .collect(Collectors.toList());
    }
    
    public void delete(UUID id) {
        if (!usuarioConvidadoRepository.existsById(id)) {
            throw new IllegalArgumentException("Usuário convidado não encontrado com id: " + id);
        }
        usuarioConvidadoRepository.deleteById(id);
    }
    
    /**
     * Aceita convite e define senha do usuário convidado
     */
    public UsuarioConvidadoResponse aceitarConvite(String token, String senha) {
        UsuarioConvidado convite = usuarioConvidadoRepository.findByTokenAtivacao(token)
                .orElseThrow(() -> new IllegalArgumentException("Token inválido ou expirado"));
        
        // Verificar se o token não expirou
        if (convite.getTokenExpiracao().isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException("Token expirado. Solicite um novo convite ao administrador.");
        }
        
        // Verificar se já aceitou o convite
        if (Boolean.TRUE.equals(convite.getAceito())) {
            throw new IllegalArgumentException("Convite já foi aceito");
        }
        
        // Verificar se já definiu senha
        if (Boolean.TRUE.equals(convite.getSenhaDefinida())) {
            throw new IllegalArgumentException("Senha já foi definida para este convite");
        }
        
        // Verificar se já existe usuário com este email
        if (usuarioRepository.existsByEmail(convite.getEmail())) {
            throw new IllegalArgumentException("Já existe um usuário cadastrado com este email");
        }
        
        // Criar o usuário
        Usuario novoUsuario = new Usuario(
            convite.getNome(),
            convite.getEmail(),
            passwordEncoder.encode(senha),
            TipoUsuario.CLIENTE
        );
        novoUsuario.setTelefone(convite.getTelefone());
        // Status ATIVO já é definido no construtor
        
        Usuario usuarioSalvo = usuarioRepository.save(novoUsuario);
        
        // Associar cliente ao usuário criado
        if (convite.getCliente() != null) {
            com.sismop.domain.entity.ClienteUsuario clienteUsuario = new com.sismop.domain.entity.ClienteUsuario(
                convite.getCliente(),
                usuarioSalvo,
                java.time.LocalDate.now()
            );
            clienteUsuarioRepository.save(clienteUsuario);
        }
        
        // Marcar convite como aceito e senha definida
        convite.setAceito(true);
        convite.setSenhaDefinida(true);
        convite.setUsuarioCriado(usuarioSalvo);
        convite.setTokenAtivacao(null); // Limpar token por segurança
        
        UsuarioConvidado updated = usuarioConvidadoRepository.save(convite);
        return new UsuarioConvidadoResponse(updated);
    }
    
    /**
     * Lista convites do cliente logado
     */
    public List<UsuarioConvidadoResponse> findByCurrentCliente() {
        Usuario currentUser = getCurrentUser();
        if (currentUser == null || currentUser.getTipo() != TipoUsuario.CLIENTE) {
            throw new IllegalArgumentException("Usuário não é um cliente");
        }
        
        UUID clienteId = getClienteIdByUsuario(currentUser.getId());
        if (clienteId == null) {
            throw new IllegalArgumentException("Usuário não está vinculado a nenhum cliente");
        }
        
        return findByClienteId(clienteId);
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
}

