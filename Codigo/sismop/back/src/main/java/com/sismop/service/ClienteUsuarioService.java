package com.sismop.service;

import com.sismop.domain.entity.Cliente;
import com.sismop.domain.entity.ClienteUsuario;
import com.sismop.domain.entity.ClienteUsuarioId;
import com.sismop.domain.entity.Usuario;
import com.sismop.dto.response.ClienteUsuarioResponse;
import com.sismop.repository.ClienteRepository;
import com.sismop.repository.ClienteUsuarioRepository;
import com.sismop.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class ClienteUsuarioService {
    
    @Autowired
    private ClienteUsuarioRepository clienteUsuarioRepository;
    
    @Autowired
    private UsuarioRepository usuarioRepository;
    
    @Autowired
    private ClienteRepository clienteRepository;
    
    @Transactional
    public ClienteUsuarioResponse vincularUsuarioAoCliente(UUID usuarioId, UUID clienteId) {
        // Verificar se o usuário existe
        Usuario usuario = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new IllegalArgumentException("Usuário não encontrado com id: " + usuarioId));
        
        // Verificar se o cliente existe
        Cliente cliente = clienteRepository.findById(clienteId)
                .orElseThrow(() -> new IllegalArgumentException("Cliente não encontrado com id: " + clienteId));
        
        // Verificar se já existe um vínculo ativo
        var vinculoExistente = clienteUsuarioRepository
                .findByClienteIdAndUsuarioId(clienteId, usuarioId);
        
        if (vinculoExistente.isPresent()) {
            ClienteUsuario vinculo = vinculoExistente.get();
            if (vinculo.getAtivo()) {
                throw new IllegalArgumentException("Já existe um vínculo ativo entre este usuário e cliente");
            }
            // Reativar vínculo existente
            vinculo.setAtivo(true);
            vinculo.setDataVinculo(LocalDate.now());
            clienteUsuarioRepository.save(vinculo);
            return new ClienteUsuarioResponse(vinculo);
        }
        
        // Criar novo vínculo
        ClienteUsuario novoVinculo = new ClienteUsuario(cliente, usuario, LocalDate.now());
        clienteUsuarioRepository.save(novoVinculo);
        
        return new ClienteUsuarioResponse(novoVinculo);
    }
    
    @Transactional
    public void desvincularUsuarioDoCliente(UUID usuarioId, UUID clienteId) {
        ClienteUsuario vinculo = clienteUsuarioRepository
                .findByClienteIdAndUsuarioId(clienteId, usuarioId)
                .orElseThrow(() -> new IllegalArgumentException("Vínculo não encontrado"));
        
        vinculo.setAtivo(false);
        clienteUsuarioRepository.save(vinculo);
    }
    
    public List<ClienteUsuarioResponse> listarVinculosPorUsuario(UUID usuarioId) {
        return clienteUsuarioRepository.findByUsuarioIdAndAtivoTrue(usuarioId)
                .stream()
                .map(ClienteUsuarioResponse::new)
                .collect(Collectors.toList());
    }
    
    public List<ClienteUsuarioResponse> listarVinculosPorCliente(UUID clienteId) {
        return clienteUsuarioRepository.findByClienteIdAndAtivoTrue(clienteId)
                .stream()
                .map(ClienteUsuarioResponse::new)
                .collect(Collectors.toList());
    }
    
    public long contarVinculosPorUsuario(UUID usuarioId) {
        return clienteUsuarioRepository.countByUsuarioIdAndAtivoTrue(usuarioId);
    }
    
    public long contarVinculosPorCliente(UUID clienteId) {
        return clienteUsuarioRepository.countByClienteIdAndAtivoTrue(clienteId);
    }
}

