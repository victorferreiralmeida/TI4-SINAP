package com.sismop.service;

import com.sismop.domain.entity.Cliente;
import com.sismop.dto.request.ClienteRequest;
import com.sismop.dto.response.ClienteResponse;
import com.sismop.repository.ClienteRepository;
import com.sismop.repository.ContaBancariaRepository;
import com.sismop.repository.MovimentoBancarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@Transactional
public class ClienteService {
    
    @Autowired
    private ClienteRepository clienteRepository;
    
    @Autowired
    private ContaBancariaRepository contaBancariaRepository;
    
    @Autowired
    private MovimentoBancarioRepository movimentoBancarioRepository;
    
    public Page<ClienteResponse> findAll(Pageable pageable) {
        return clienteRepository.findAll(pageable)
                .map(this::toResponseWithPatrimonio);
    }
    
    public List<ClienteResponse> findAll() {
        return clienteRepository.findAll()
                .stream()
                .map(this::toResponseWithPatrimonio)
                .toList();
    }
    
    public Optional<ClienteResponse> findById(UUID id) {
        return clienteRepository.findById(id)
                .map(this::toResponseWithPatrimonio);
    }
    
    public Optional<ClienteResponse> findByCnpj(String cnpj) {
        return clienteRepository.findByCnpj(cnpj)
                .map(this::toResponseWithPatrimonio);
    }
    
    public List<ClienteResponse> findByRazaoSocialContaining(String razaoSocial) {
        return clienteRepository.findByRazaoSocialContainingIgnoreCase(razaoSocial)
                .stream()
                .map(this::toResponseWithPatrimonio)
                .toList();
    }
    
    public Page<ClienteResponse> searchClientes(String search, Pageable pageable) {
        return clienteRepository.searchClientes(search, pageable)
                .map(this::toResponseWithPatrimonio);
    }
    
    /**
     * Converte Cliente para ClienteResponse calculando o patrimônio líquido
     */
    private ClienteResponse toResponseWithPatrimonio(Cliente cliente) {
        ClienteResponse response = new ClienteResponse(cliente);
        
        // Calcular patrimônio líquido (soma dos saldos de todas as contas)
        BigDecimal patrimonioLiquido = contaBancariaRepository.findByClienteId(cliente.getId())
            .stream()
            .map(conta -> {
                BigDecimal saldo = movimentoBancarioRepository.calcularSaldoAtePeriodo(
                    conta.getId(), 
                    LocalDateTime.now()
                );
                return saldo != null ? saldo : BigDecimal.ZERO;
            })
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        response.setPatrimonioLiquido(patrimonioLiquido);
        return response;
    }
    
    public ClienteResponse create(ClienteRequest request) {
        if (clienteRepository.existsByCnpj(request.getCnpj())) {
            throw new IllegalArgumentException("Cliente com CNPJ " + request.getCnpj() + " já existe");
        }
        
        Cliente cliente = new Cliente();
        cliente.setRazaoSocial(request.getRazaoSocial());
        cliente.setCnpj(request.getCnpj());
        cliente.setInscricaoEstadual(request.getInscricaoEstadual());
        cliente.setEndereco(request.getEndereco());
        
        Cliente savedCliente = clienteRepository.save(cliente);
        return new ClienteResponse(savedCliente);
    }
    
    public ClienteResponse update(UUID id, ClienteRequest request) {
        Cliente cliente = clienteRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Cliente não encontrado com id: " + id));
        
        
        if (!cliente.getCnpj().equals(request.getCnpj()) && 
            clienteRepository.existsByCnpj(request.getCnpj())) {
            throw new IllegalArgumentException("Cliente com CNPJ " + request.getCnpj() + " já existe");
        }
        
        cliente.setRazaoSocial(request.getRazaoSocial());
        cliente.setCnpj(request.getCnpj());
        cliente.setInscricaoEstadual(request.getInscricaoEstadual());
        cliente.setEndereco(request.getEndereco());
        
        Cliente updatedCliente = clienteRepository.save(cliente);
        return new ClienteResponse(updatedCliente);
    }
    
    public void delete(UUID id) {
        if (!clienteRepository.existsById(id)) {
            throw new IllegalArgumentException("Cliente não encontrado com id: " + id);
        }
        clienteRepository.deleteById(id);
    }
    
    public boolean existsById(UUID id) {
        return clienteRepository.existsById(id);
    }
    
    public boolean existsByCnpj(String cnpj) {
        return clienteRepository.existsByCnpj(cnpj);
    }
}
