package com.sismop.repository;

import com.sismop.domain.entity.SolicitacaoAcesso;
import com.sismop.domain.enums.StatusSolicitacao;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface SolicitacaoAcessoRepository extends JpaRepository<SolicitacaoAcesso, UUID> {
    
    Page<SolicitacaoAcesso> findByStatus(StatusSolicitacao status, Pageable pageable);
    
    List<SolicitacaoAcesso> findByStatus(StatusSolicitacao status);
    
    Optional<SolicitacaoAcesso> findByEmail(String email);
    
    Optional<SolicitacaoAcesso> findByTokenAtivacao(String tokenAtivacao);
    
    boolean existsByEmail(String email);
    
    @Query("SELECT s FROM SolicitacaoAcesso s WHERE " +
           "LOWER(s.nome) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(s.email) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "s.telefone LIKE CONCAT('%', :search, '%')")
    Page<SolicitacaoAcesso> search(@Param("search") String search, Pageable pageable);
    
    @Query("SELECT s FROM SolicitacaoAcesso s WHERE s.status = :status AND " +
           "(LOWER(s.nome) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(s.email) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "s.telefone LIKE CONCAT('%', :search, '%'))")
    Page<SolicitacaoAcesso> searchByStatus(@Param("status") StatusSolicitacao status, 
                                           @Param("search") String search, 
                                           Pageable pageable);
    
    @Query("SELECT COUNT(s) FROM SolicitacaoAcesso s WHERE s.status = :status")
    long countByStatus(@Param("status") StatusSolicitacao status);
    
    @Query("SELECT s FROM SolicitacaoAcesso s WHERE s.dataSolicitacao BETWEEN :startDate AND :endDate")
    List<SolicitacaoAcesso> findByDataSolicitacaoBetween(@Param("startDate") LocalDateTime startDate, 
                                                          @Param("endDate") LocalDateTime endDate);
}

