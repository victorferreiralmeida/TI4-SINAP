package com.sismop.service;

import com.sismop.domain.entity.Usuario;
import com.sismop.domain.enums.StatusUsuario;
import com.sismop.domain.enums.TipoUsuario;
import com.sismop.dto.request.UsuarioCreateRequest;
import com.sismop.dto.response.UsuarioResponse;
import com.sismop.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class UsuarioService {
    
    @Autowired
    private UsuarioRepository usuarioRepository;
    
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    public Optional<UsuarioResponse> findById(UUID id) {
        return usuarioRepository.findById(id)
                .map(UsuarioResponse::new);
    }
    
    public Optional<UsuarioResponse> findByEmail(String email) {
        return usuarioRepository.findByEmail(email)
                .map(UsuarioResponse::new);
    }
    
    public Optional<UsuarioResponse> findByEmailAndStatus(String email, StatusUsuario status) {
        return usuarioRepository.findByEmailAndStatus(email, status)
                .map(UsuarioResponse::new);
    }
    
    public Page<UsuarioResponse> findAll(Pageable pageable) {
        return usuarioRepository.findAll(pageable)
                .map(UsuarioResponse::new);
    }
    
    public List<UsuarioResponse> findByTipo(TipoUsuario tipo) {
        return usuarioRepository.findByTipo(tipo)
                .stream()
                .map(UsuarioResponse::new)
                .toList();
    }
    
    public List<UsuarioResponse> findByStatus(StatusUsuario status) {
        return usuarioRepository.findByStatus(status)
                .stream()
                .map(UsuarioResponse::new)
                .toList();
    }
    
    public List<UsuarioResponse> findByNomeContaining(String nome) {
        return usuarioRepository.findByNomeContainingIgnoreCase(nome)
                .stream()
                .map(UsuarioResponse::new)
                .toList();
    }
    
    public Page<UsuarioResponse> searchUsuarios(String search, Pageable pageable) {
        return usuarioRepository.searchUsuarios(search, pageable)
                .map(UsuarioResponse::new);
    }
    
    public boolean existsById(UUID id) {
        return usuarioRepository.existsById(id);
    }
    
    public boolean existsByEmail(String email) {
        return usuarioRepository.existsByEmail(email);
    }
    
    public long countByTipoAndStatus(TipoUsuario tipo, StatusUsuario status) {
        return usuarioRepository.countByTipoAndStatus(tipo, status);
    }
    
    @Transactional
    public UsuarioResponse createUser(UsuarioCreateRequest request) {
        if (usuarioRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Erro: Email já cadastrado");
        }
        
        Usuario usuario = new Usuario();
        usuario.setId(UUID.randomUUID());
        usuario.setNome(request.getNome());
        usuario.setEmail(request.getEmail());
        usuario.setTelefone(request.getTelefone());
        usuario.setTipo(request.getTipo());
        usuario.setStatus(StatusUsuario.ATIVO);
        usuario.setSenhaHash(passwordEncoder.encode(request.getSenha()));
        usuario.setCreatedAt(LocalDateTime.now());
        usuario.setUpdatedAt(LocalDateTime.now());
        
        usuarioRepository.save(usuario);
        
        return new UsuarioResponse(usuario);
    }
    
    @Transactional
    public UsuarioResponse updateUser(UUID id, UsuarioCreateRequest request) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Usuário não encontrado com id: " + id));
        
        // Verificar se o email já existe em outro usuário
        if (!usuario.getEmail().equals(request.getEmail()) && 
            usuarioRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Erro: Email já cadastrado");
        }
        
        usuario.setNome(request.getNome());
        usuario.setEmail(request.getEmail());
        usuario.setTelefone(request.getTelefone());
        usuario.setTipo(request.getTipo());
        
        // Atualizar senha apenas se fornecida
        if (request.getSenha() != null && !request.getSenha().trim().isEmpty()) {
            usuario.setSenhaHash(passwordEncoder.encode(request.getSenha()));
        }
        
        usuario.setUpdatedAt(LocalDateTime.now());
        
        usuarioRepository.save(usuario);
        
        return new UsuarioResponse(usuario);
    }
    
    @Transactional
    public void deleteUser(UUID id) {
        if (!usuarioRepository.existsById(id)) {
            throw new IllegalArgumentException("Usuário não encontrado com id: " + id);
        }
        usuarioRepository.deleteById(id);
    }
}
