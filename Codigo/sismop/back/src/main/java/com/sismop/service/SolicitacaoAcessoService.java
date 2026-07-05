package com.sismop.service;

import com.sismop.domain.entity.Cliente;
import com.sismop.domain.entity.ClienteUsuario;
import com.sismop.domain.entity.SolicitacaoAcesso;
import com.sismop.domain.entity.Usuario;
import com.sismop.domain.enums.StatusSolicitacao;
import com.sismop.dto.request.SolicitacaoAcessoRequest;
import com.sismop.dto.response.SolicitacaoAcessoResponse;
import com.sismop.repository.ClienteRepository;
import com.sismop.repository.ClienteUsuarioRepository;
import com.sismop.repository.SolicitacaoAcessoRepository;
import com.sismop.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@Transactional
public class SolicitacaoAcessoService {
    
    @Autowired
    private SolicitacaoAcessoRepository solicitacaoAcessoRepository;
    
    @Autowired
    private UsuarioRepository usuarioRepository;
    
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    @Autowired
    private ClienteRepository clienteRepository;
    
    @Autowired
    private ClienteUsuarioRepository clienteUsuarioRepository;
    
    /**
     * Cria uma nova solicitação de acesso (público - sem autenticação)
     */
    public SolicitacaoAcessoResponse criar(SolicitacaoAcessoRequest request) {
        // Verificar se já existe uma solicitação pendente com este email
        Optional<SolicitacaoAcesso> solicitacaoExistente = solicitacaoAcessoRepository.findByEmail(request.getEmail());
        if (solicitacaoExistente.isPresent()) {
            SolicitacaoAcesso existente = solicitacaoExistente.get();
            if (existente.getStatus() == StatusSolicitacao.PENDENTE) {
                throw new IllegalArgumentException("Já existe uma solicitação pendente para este email. Aguarde a análise.");
            }
        }
        
        SolicitacaoAcesso solicitacao = new SolicitacaoAcesso();
        solicitacao.setNome(request.getNome());
        solicitacao.setEmail(request.getEmail());
        solicitacao.setTelefone(request.getTelefone());
        solicitacao.setObservacoes(request.getObservacoes());
        solicitacao.setStatus(StatusSolicitacao.PENDENTE);
        solicitacao.setDataSolicitacao(LocalDateTime.now());
        
        SolicitacaoAcesso saved = solicitacaoAcessoRepository.save(solicitacao);
        return new SolicitacaoAcessoResponse(saved);
    }
    
    public Page<SolicitacaoAcessoResponse> findAll(Pageable pageable) {
        return solicitacaoAcessoRepository.findAll(pageable)
                .map(SolicitacaoAcessoResponse::new);
    }
    
    public Page<SolicitacaoAcessoResponse> findByStatus(StatusSolicitacao status, Pageable pageable) {
        return solicitacaoAcessoRepository.findByStatus(status, pageable)
                .map(SolicitacaoAcessoResponse::new);
    }
    
    public Page<SolicitacaoAcessoResponse> search(String search, Pageable pageable) {
        return solicitacaoAcessoRepository.search(search, pageable)
                .map(SolicitacaoAcessoResponse::new);
    }
    
    public Page<SolicitacaoAcessoResponse> searchByStatus(StatusSolicitacao status, String search, Pageable pageable) {
        return solicitacaoAcessoRepository.searchByStatus(status, search, pageable)
                .map(SolicitacaoAcessoResponse::new);
    }
    
    public Optional<SolicitacaoAcessoResponse> findById(UUID id) {
        return solicitacaoAcessoRepository.findById(id)
                .map(SolicitacaoAcessoResponse::new);
    }
    
    public SolicitacaoAcessoResponse aprovar(UUID id) {
        SolicitacaoAcesso solicitacao = solicitacaoAcessoRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Solicitação não encontrada"));
        
        if (solicitacao.getStatus() != StatusSolicitacao.PENDENTE) {
            throw new IllegalArgumentException("Apenas solicitações pendentes podem ser aprovadas");
        }
        
        // Verificar se já existe usuário com este email
        if (usuarioRepository.findByEmail(solicitacao.getEmail()).isPresent()) {
            throw new IllegalArgumentException("Já existe um usuário cadastrado com este email");
        }
        
        // Gerar token de ativação (válido por 7 dias)
        String token = java.util.UUID.randomUUID().toString();
        solicitacao.setTokenAtivacao(token);
        solicitacao.setTokenExpiracao(LocalDateTime.now().plusDays(7));
        
        solicitacao.setStatus(StatusSolicitacao.APROVADA);
        solicitacao.setDataResposta(LocalDateTime.now());
        solicitacao.setUsuarioResposta(getCurrentUser());
        solicitacao.setSenhaDefinida(false);
        
        SolicitacaoAcesso updated = solicitacaoAcessoRepository.save(solicitacao);
        return new SolicitacaoAcessoResponse(updated);
    }
    
    public SolicitacaoAcessoResponse rejeitar(UUID id, String motivo) {
        SolicitacaoAcesso solicitacao = solicitacaoAcessoRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Solicitação não encontrada"));
        
        if (solicitacao.getStatus() != StatusSolicitacao.PENDENTE) {
            throw new IllegalArgumentException("Apenas solicitações pendentes podem ser rejeitadas");
        }
        
        solicitacao.setStatus(StatusSolicitacao.REJEITADA);
        solicitacao.setDataResposta(LocalDateTime.now());
        solicitacao.setUsuarioResposta(getCurrentUser());
        solicitacao.setMotivoRejeicao(motivo);
        
        SolicitacaoAcesso updated = solicitacaoAcessoRepository.save(solicitacao);
        return new SolicitacaoAcessoResponse(updated);
    }
    
    public void delete(UUID id) {
        if (!solicitacaoAcessoRepository.existsById(id)) {
            throw new IllegalArgumentException("Solicitação não encontrada");
        }
        solicitacaoAcessoRepository.deleteById(id);
    }
    
    public long countByStatus(StatusSolicitacao status) {
        return solicitacaoAcessoRepository.countByStatus(status);
    }
    
    public SolicitacaoAcessoResponse definirSenha(String token, String senha) {
        SolicitacaoAcesso solicitacao = solicitacaoAcessoRepository.findByTokenAtivacao(token)
                .orElseThrow(() -> new IllegalArgumentException("Token inválido ou expirado"));
        
        // Verificar se o token não expirou
        if (solicitacao.getTokenExpiracao().isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException("Token expirado. Solicite um novo link ao administrador.");
        }
        
        // Verificar se já definiu senha
        if (Boolean.TRUE.equals(solicitacao.getSenhaDefinida())) {
            throw new IllegalArgumentException("Senha já foi definida para esta solicitação");
        }
        
        // Verificar se já existe usuário com este email
        if (usuarioRepository.findByEmail(solicitacao.getEmail()).isPresent()) {
            throw new IllegalArgumentException("Já existe um usuário cadastrado com este email");
        }
        
        // Criar o usuário (usando o construtor padrão do Usuario como no AuthController)
        Usuario novoUsuario = new Usuario(
            solicitacao.getNome(),
            solicitacao.getEmail(),
            passwordEncoder.encode(senha),
            com.sismop.domain.enums.TipoUsuario.CLIENTE
        );
        novoUsuario.setTelefone(solicitacao.getTelefone());
        // Status ATIVO já é definido no construtor de Usuario
        
        Usuario usuarioSalvo = usuarioRepository.save(novoUsuario);
        
        // Criar um novo Cliente para o usuário aprovado
        // Usar o nome da solicitação como razão social
        // Gerar um CNPJ temporário baseado no email (formato: hash do email)
        String cnpjTemporario = gerarCnpjTemporario(solicitacao.getEmail());
        
        // Verificar se já existe cliente com este CNPJ (improvável, mas verificar)
        while (clienteRepository.findByCnpj(cnpjTemporario).isPresent()) {
            cnpjTemporario = gerarCnpjTemporario(solicitacao.getEmail() + java.util.UUID.randomUUID().toString());
        }
        
        Cliente novoCliente = new Cliente(
            solicitacao.getNome(),
            cnpjTemporario
        );
        // Endereço e inscrição estadual podem ser preenchidos depois pelo backoffice
        
        Cliente clienteSalvo = clienteRepository.save(novoCliente);
        
        // Vincular usuário ao novo cliente criado
        ClienteUsuario clienteUsuario = new ClienteUsuario(
            clienteSalvo,
            usuarioSalvo,
            java.time.LocalDate.now()
        );
        // ativo = true já é definido no construtor de ClienteUsuario
        clienteUsuarioRepository.save(clienteUsuario);
        
        // Marcar senha como definida
        solicitacao.setSenhaDefinida(true);
        solicitacao.setTokenAtivacao(null); // Limpar token por segurança
        
        SolicitacaoAcesso updated = solicitacaoAcessoRepository.save(solicitacao);
        return new SolicitacaoAcessoResponse(updated);
    }
    
    /**
     * Gera um CNPJ temporário baseado no email do usuário
     * Formato: 99 (prefixo temporário) + hash do email (12 dígitos) = 14 dígitos
     * Isso garante que seja claramente um CNPJ temporário e único
     */
    private String gerarCnpjTemporario(String email) {
        // Gerar hash do email
        int hashCode = email.hashCode();
        // Converter para string positiva
        String hashStr = String.valueOf(Math.abs(hashCode));
        
        // Garantir 12 dígitos (preencher com zeros à esquerda ou truncar)
        if (hashStr.length() < 12) {
            // Preencher com zeros à esquerda
            hashStr = String.format("%012d", Long.parseLong(hashStr));
        } else if (hashStr.length() > 12) {
            // Truncar para 12 dígitos
            hashStr = hashStr.substring(0, 12);
        }
        
        // Prefixo "99" indica CNPJ temporário (não é um CNPJ válido real)
        return "99" + hashStr;
    }
    
    private Usuario getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.isAuthenticated()) {
            String email = authentication.getName();
            return usuarioRepository.findByEmail(email).orElse(null);
        }
        return null;
    }
}

