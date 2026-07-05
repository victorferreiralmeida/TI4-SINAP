package com.sismop.service;

import com.sismop.domain.entity.FundoAtivo;
import com.sismop.domain.entity.HistoricoCotas;
import com.sismop.domain.entity.HistoricoCotasId;
import com.sismop.dto.request.HistoricoCotasRequest;
import com.sismop.dto.response.HistoricoCotasResponse;
import com.sismop.repository.FundoAtivoRepository;
import com.sismop.repository.HistoricoCotasRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@Transactional
public class HistoricoCotasService {
    
    @Autowired
    private HistoricoCotasRepository historicoCotasRepository;
    
    @Autowired
    private FundoAtivoRepository fundoAtivoRepository;
    
    public Page<HistoricoCotasResponse> findAll(Pageable pageable) {
        return historicoCotasRepository.findAll(pageable)
                .map(this::convertToResponse);
    }
    
    public List<HistoricoCotasResponse> findAll() {
        return historicoCotasRepository.findAll()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }
    
    public Optional<HistoricoCotasResponse> findById(UUID fundoId, LocalDate data) {
        return historicoCotasRepository.findByFundoIdAndData(fundoId, data)
                .map(this::convertToResponse);
    }
    
    public List<HistoricoCotasResponse> findByFundoId(UUID fundoId) {
        return historicoCotasRepository.findByFundoIdOrderByDataDesc(fundoId)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }
    
    public List<HistoricoCotasResponse> findByFundoIdAndDataBetween(UUID fundoId, LocalDate dataInicio, LocalDate dataFim) {
        return historicoCotasRepository.findByFundoIdAndDataBetween(fundoId, dataInicio, dataFim)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }
    
    public List<HistoricoCotasResponse> findByData(LocalDate data) {
        return historicoCotasRepository.findByDataOrderByFundoNome(data)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }
    
    public List<HistoricoCotasResponse> findByDataBetween(LocalDate dataInicio, LocalDate dataFim) {
        return historicoCotasRepository.findByDataBetweenOrderByDataDescFundoNome(dataInicio, dataFim)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }
    
    public List<HistoricoCotasResponse> findByFundoCnpjFundo(String cnpjFundo) {
        return historicoCotasRepository.findByFundoCnpjFundoOrderByDataDesc(cnpjFundo)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }
    
    public List<HistoricoCotasResponse> findByFonte(String fonte) {
        return historicoCotasRepository.findByFonteOrderByDataDesc(fonte)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }
    
    public List<HistoricoCotasResponse> findByObtencao(String obtencao) {
        return historicoCotasRepository.findByObtencaoOrderByDataDesc(obtencao)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }
    
    public Page<HistoricoCotasResponse> searchHistorico(String search, Pageable pageable) {
        return historicoCotasRepository.searchHistorico(search, pageable)
                .map(this::convertToResponse);
    }
    
    public HistoricoCotasResponse create(HistoricoCotasRequest request) {
        // Verificar se o fundo existe
        FundoAtivo fundo = fundoAtivoRepository.findById(request.getFundoId())
                .orElseThrow(() -> new IllegalArgumentException("Fundo não encontrado com id: " + request.getFundoId()));
        
        // Verificar se já existe cota para este fundo nesta data
        if (historicoCotasRepository.existsByFundoIdAndData(request.getFundoId(), request.getData())) {
            throw new IllegalArgumentException("Já existe cota para o fundo " + fundo.getNome() + " na data " + request.getData());
        }
        
        HistoricoCotas historicoCotas = new HistoricoCotas();
        historicoCotas.setFundo(fundo);
        historicoCotas.setId(new HistoricoCotasId(request.getFundoId(), request.getData()));
        historicoCotas.setValorCota(request.getValorCota());
        historicoCotas.setFonte(request.getFonte() != null ? request.getFonte() : "Manual");
        historicoCotas.setObtencao(request.getObtencao() != null ? request.getObtencao() : "Manual");
        
        // Marcar como editado manualmente
        historicoCotas.setEditadoManualmente(true);
        historicoCotas.setDataUltimaAlteracao(LocalDateTime.now());
        historicoCotas.setUsuarioUltimaAlteracao(getCurrentUsername());
        
        HistoricoCotas savedHistoricoCotas = historicoCotasRepository.save(historicoCotas);
        return convertToResponse(savedHistoricoCotas);
    }
    
    public HistoricoCotasResponse update(UUID fundoId, LocalDate data, HistoricoCotasRequest request) {
        HistoricoCotas historicoCotas = historicoCotasRepository.findByFundoIdAndData(fundoId, data)
                .orElseThrow(() -> new IllegalArgumentException("Histórico de cotas não encontrado para o fundo " + fundoId + " na data " + data));
        
        // Se a data mudou, verificar se não existe conflito
        if (!data.equals(request.getData()) && 
            historicoCotasRepository.existsByFundoIdAndData(request.getFundoId(), request.getData())) {
            throw new IllegalArgumentException("Já existe cota para o fundo " + request.getFundoId() + " na data " + request.getData());
        }
        
        // Se o fundo mudou, verificar se existe
        if (!fundoId.equals(request.getFundoId())) {
            FundoAtivo fundo = fundoAtivoRepository.findById(request.getFundoId())
                    .orElseThrow(() -> new IllegalArgumentException("Fundo não encontrado com id: " + request.getFundoId()));
            historicoCotas.setFundo(fundo);
        }
        
        historicoCotas.setId(new HistoricoCotasId(request.getFundoId(), request.getData()));
        historicoCotas.setValorCota(request.getValorCota());
        historicoCotas.setFonte(request.getFonte() != null ? request.getFonte() : "Manual");
        historicoCotas.setObtencao(request.getObtencao() != null ? request.getObtencao() : "Edição Manual");
        
        // Marcar como editado manualmente
        historicoCotas.setEditadoManualmente(true);
        historicoCotas.setDataUltimaAlteracao(LocalDateTime.now());
        historicoCotas.setUsuarioUltimaAlteracao(getCurrentUsername());
        
        HistoricoCotas updatedHistoricoCotas = historicoCotasRepository.save(historicoCotas);
        return convertToResponse(updatedHistoricoCotas);
    }
    
    public void delete(UUID fundoId, LocalDate data) {
        HistoricoCotasId id = new HistoricoCotasId(fundoId, data);
        if (!historicoCotasRepository.existsById(id)) {
            throw new IllegalArgumentException("Histórico de cotas não encontrado para o fundo " + fundoId + " na data " + data);
        }
        historicoCotasRepository.deleteById(id);
    }
    
    public boolean existsById(UUID fundoId, LocalDate data) {
        return historicoCotasRepository.existsByFundoIdAndData(fundoId, data);
    }
    
    public List<HistoricoCotasResponse> updateBatch(List<HistoricoCotasRequest> requests) {
        List<HistoricoCotasResponse> responses = new java.util.ArrayList<>();
        String currentUser = getCurrentUsername();
        LocalDateTime updateTime = LocalDateTime.now();
        
        for (HistoricoCotasRequest request : requests) {
            try {
                HistoricoCotas historicoCotas = historicoCotasRepository.findByFundoIdAndData(request.getFundoId(), request.getData())
                        .orElseThrow(() -> new IllegalArgumentException("Histórico de cotas não encontrado para o fundo " + request.getFundoId() + " na data " + request.getData()));
                
                // Atualizar valores
                historicoCotas.setValorCota(request.getValorCota());
                historicoCotas.setFonte(request.getFonte() != null ? request.getFonte() : "Manual");
                historicoCotas.setObtencao(request.getObtencao() != null ? request.getObtencao() : "Edição em Lote");
                
                // Marcar como editado manualmente
                historicoCotas.setEditadoManualmente(true);
                historicoCotas.setDataUltimaAlteracao(updateTime);
                historicoCotas.setUsuarioUltimaAlteracao(currentUser);
                
                HistoricoCotas updatedHistoricoCotas = historicoCotasRepository.save(historicoCotas);
                responses.add(convertToResponse(updatedHistoricoCotas));
            } catch (Exception e) {
                throw new IllegalArgumentException("Erro ao atualizar cota do fundo " + request.getFundoId() + " na data " + request.getData() + ": " + e.getMessage());
            }
        }
        
        return responses;
    }
    
    private HistoricoCotasResponse convertToResponse(HistoricoCotas historicoCotas) {
        return new HistoricoCotasResponse(
                historicoCotas.getFundo().getId(),
                historicoCotas.getFundo().getNome(),
                historicoCotas.getFundo().getCnpjFundo(),
                historicoCotas.getId().getData(),
                historicoCotas.getValorCota(),
                historicoCotas.getFonte(),
                historicoCotas.getObtencao(),
                historicoCotas.getEditadoManualmente(),
                historicoCotas.getDataUltimaAlteracao(),
                historicoCotas.getUsuarioUltimaAlteracao()
        );
    }
    
    private String getCurrentUsername() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.isAuthenticated()) {
            return authentication.getName();
        }
        return "Sistema";
    }
}
