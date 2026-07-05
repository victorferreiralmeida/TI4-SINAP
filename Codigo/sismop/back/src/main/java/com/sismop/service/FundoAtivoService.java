package com.sismop.service;

import com.sismop.domain.entity.FundoAtivo;
import com.sismop.dto.request.FundoAtivoRequest;
import com.sismop.dto.response.FundoAtivoResponse;
import com.sismop.repository.FundoAtivoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@Transactional
public class FundoAtivoService {
    
    @Autowired
    private FundoAtivoRepository fundoAtivoRepository;
    
    public Page<FundoAtivoResponse> findAll(Pageable pageable) {
        return fundoAtivoRepository.findAll(pageable)
                .map(this::convertToResponse);
    }
    
    public List<FundoAtivoResponse> findAll() {
        return fundoAtivoRepository.findAll()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }
    
    public Optional<FundoAtivoResponse> findById(UUID id) {
        return fundoAtivoRepository.findById(id)
                .map(this::convertToResponse);
    }
    
    public Optional<FundoAtivoResponse> findByCnpjFundo(String cnpjFundo) {
        return fundoAtivoRepository.findByCnpjFundo(cnpjFundo)
                .map(this::convertToResponse);
    }
    
    public List<FundoAtivoResponse> findByNomeContaining(String nome) {
        return fundoAtivoRepository.findByNomeContainingIgnoreCase(nome)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }
    
    public List<FundoAtivoResponse> findByAdministradorContaining(String administrador) {
        return fundoAtivoRepository.findByAdministradorContainingIgnoreCase(administrador)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }
    
    public List<FundoAtivoResponse> findByClasse(String classe) {
        return fundoAtivoRepository.findByClasse(classe)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }
    
    public Page<FundoAtivoResponse> searchFundos(String search, Pageable pageable) {
        return fundoAtivoRepository.searchFundos(search, pageable)
                .map(this::convertToResponse);
    }
    
    public FundoAtivoResponse create(FundoAtivoRequest request) {
        if (fundoAtivoRepository.existsByCnpjFundo(request.getCnpjFundo())) {
            throw new IllegalArgumentException("Fundo com CNPJ " + request.getCnpjFundo() + " já existe");
        }
        
        FundoAtivo fundo = new FundoAtivo();
        fundo.setCnpjFundo(request.getCnpjFundo());
        fundo.setNome(request.getNome());
        fundo.setAdministrador(request.getAdministrador());
        fundo.setClasse(request.getClasse());
        fundo.setUrlCotaAnbima(request.getUrlCotaAnbima());
        fundo.setCodigoAnbima(request.getCodigoAnbima());
        fundo.setIsCef(request.getIsCef() != null ? request.getIsCef() : false);
        
        FundoAtivo savedFundo = fundoAtivoRepository.save(fundo);
        return convertToResponse(savedFundo);
    }
    
    public FundoAtivoResponse update(UUID id, FundoAtivoRequest request) {
        FundoAtivo fundo = fundoAtivoRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Fundo não encontrado com id: " + id));
        
        // Verificar se o CNPJ já existe em outro fundo
        if (!fundo.getCnpjFundo().equals(request.getCnpjFundo()) && 
            fundoAtivoRepository.existsByCnpjFundo(request.getCnpjFundo())) {
            throw new IllegalArgumentException("Fundo com CNPJ " + request.getCnpjFundo() + " já existe");
        }
        
        fundo.setCnpjFundo(request.getCnpjFundo());
        fundo.setNome(request.getNome());
        fundo.setAdministrador(request.getAdministrador());
        fundo.setClasse(request.getClasse());
        fundo.setUrlCotaAnbima(request.getUrlCotaAnbima());
        fundo.setCodigoAnbima(request.getCodigoAnbima());
        fundo.setIsCef(request.getIsCef() != null ? request.getIsCef() : false);
        
        FundoAtivo updatedFundo = fundoAtivoRepository.save(fundo);
        return convertToResponse(updatedFundo);
    }
    
    public void delete(UUID id) {
        if (!fundoAtivoRepository.existsById(id)) {
            throw new IllegalArgumentException("Fundo não encontrado com id: " + id);
        }
        fundoAtivoRepository.deleteById(id);
    }
    
    public boolean existsById(UUID id) {
        return fundoAtivoRepository.existsById(id);
    }
    
    public boolean existsByCnpjFundo(String cnpjFundo) {
        return fundoAtivoRepository.existsByCnpjFundo(cnpjFundo);
    }
    
    private FundoAtivoResponse convertToResponse(FundoAtivo fundo) {
        return new FundoAtivoResponse(
                fundo.getId(),
                fundo.getCnpjFundo(),
                fundo.getNome(),
                fundo.getAdministrador(),
                fundo.getClasse(),
                fundo.getUrlCotaAnbima(),
                fundo.getCodigoAnbima(),
                fundo.getIsCef(),
                fundo.getCreatedAt(),
                fundo.getUpdatedAt()
        );
    }
}
