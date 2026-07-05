package com.sismop.repository;

import com.sismop.domain.entity.LinhaProcessamentoRet;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface LinhaProcessamentoRetRepository extends JpaRepository<LinhaProcessamentoRet, UUID> {
    
    List<LinhaProcessamentoRet> findByArquivoIdOrderByNumeroLinhaAsc(UUID arquivoId);
    
    @Query("SELECT l FROM LinhaProcessamentoRet l WHERE l.arquivo.id = :arquivoId AND l.sucesso = false")
    List<LinhaProcessamentoRet> findErrosByArquivoId(@Param("arquivoId") UUID arquivoId);
    
    @Query("SELECT l FROM LinhaProcessamentoRet l WHERE l.arquivo.id = :arquivoId AND l.tipoMensagem = 'AVISO'")
    List<LinhaProcessamentoRet> findAvisosByArquivoId(@Param("arquivoId") UUID arquivoId);
    
    @Query("SELECT COUNT(l) FROM LinhaProcessamentoRet l WHERE l.arquivo.id = :arquivoId AND l.sucesso = false")
    long countErrosByArquivoId(@Param("arquivoId") UUID arquivoId);
    
    @Query("SELECT COUNT(l) FROM LinhaProcessamentoRet l WHERE l.arquivo.id = :arquivoId AND l.tipoMensagem = 'AVISO'")
    long countAvisosByArquivoId(@Param("arquivoId") UUID arquivoId);
}

