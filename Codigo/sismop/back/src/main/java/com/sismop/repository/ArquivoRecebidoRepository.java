package com.sismop.repository;

import com.sismop.domain.entity.ArquivoRecebido;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ArquivoRecebidoRepository extends JpaRepository<ArquivoRecebido, UUID> {
    
    Optional<ArquivoRecebido> findByHash(String hash);
    
    List<ArquivoRecebido> findByBancoOrigem(String bancoOrigem);
    
    List<ArquivoRecebido> findByFormato(String formato);
    
    List<ArquivoRecebido> findByDataReferencia(LocalDate dataReferencia);
    
    @Query("SELECT a FROM ArquivoRecebido a WHERE a.bancoOrigem = :bancoOrigem " +
           "AND a.dataReferencia = :dataReferencia")
    List<ArquivoRecebido> findByBancoOrigemAndDataReferencia(
        @Param("bancoOrigem") String bancoOrigem,
        @Param("dataReferencia") LocalDate dataReferencia
    );
    
    @Query("SELECT a FROM ArquivoRecebido a WHERE a.dataReferencia >= :dataInicio " +
           "AND a.dataReferencia <= :dataFim ORDER BY a.dataReferencia DESC")
    List<ArquivoRecebido> findByDataReferenciaBetween(
        @Param("dataInicio") LocalDate dataInicio,
        @Param("dataFim") LocalDate dataFim
    );
    
    boolean existsByHash(String hash);
}

