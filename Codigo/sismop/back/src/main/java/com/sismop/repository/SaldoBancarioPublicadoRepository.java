package com.sismop.repository;

import com.sismop.domain.entity.SaldoBancarioPublicado;
import com.sismop.domain.entity.SaldoBancarioPublicadoId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface SaldoBancarioPublicadoRepository extends JpaRepository<SaldoBancarioPublicado, SaldoBancarioPublicadoId> {
    
    @Query("SELECT s FROM SaldoBancarioPublicado s WHERE s.conta.id = :contaId")
    List<SaldoBancarioPublicado> findByContaId(@Param("contaId") UUID contaId);
    
    @Query("SELECT s FROM SaldoBancarioPublicado s WHERE s.conta.id = :contaId " +
           "AND s.id.data = :data")
    Optional<SaldoBancarioPublicado> findByContaIdAndData(
        @Param("contaId") UUID contaId,
        @Param("data") LocalDate data
    );
    
    @Query("SELECT s FROM SaldoBancarioPublicado s WHERE s.conta.id = :contaId " +
           "AND s.id.data >= :dataInicio AND s.id.data <= :dataFim " +
           "ORDER BY s.id.data DESC")
    List<SaldoBancarioPublicado> findByContaIdAndDataBetween(
        @Param("contaId") UUID contaId,
        @Param("dataInicio") LocalDate dataInicio,
        @Param("dataFim") LocalDate dataFim
    );
    
    @Query("SELECT s FROM SaldoBancarioPublicado s WHERE s.id.data = :data")
    List<SaldoBancarioPublicado> findByData(@Param("data") LocalDate data);
    
    @Query("SELECT s FROM SaldoBancarioPublicado s WHERE s.id.data >= :dataInicio " +
           "AND s.id.data <= :dataFim ORDER BY s.id.data DESC")
    List<SaldoBancarioPublicado> findByDataBetween(
        @Param("dataInicio") LocalDate dataInicio,
        @Param("dataFim") LocalDate dataFim
    );
}

