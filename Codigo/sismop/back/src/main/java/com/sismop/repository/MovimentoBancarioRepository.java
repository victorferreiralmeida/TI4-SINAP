package com.sismop.repository;

import com.sismop.domain.entity.MovimentoBancario;
import com.sismop.domain.enums.Natureza;
import com.sismop.domain.enums.OrigemMov;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Repository
public interface MovimentoBancarioRepository extends JpaRepository<MovimentoBancario, UUID> {
    
    List<MovimentoBancario> findByContaId(UUID contaId);
    
    Page<MovimentoBancario> findByContaId(UUID contaId, Pageable pageable);
    
    List<MovimentoBancario> findByArquivoId(UUID arquivoId);
    
    List<MovimentoBancario> findByNatureza(Natureza natureza);
    
    List<MovimentoBancario> findByOrigem(OrigemMov origem);
    
    @Query("SELECT m FROM MovimentoBancario m WHERE m.conta.id = :contaId " +
           "AND m.dataHora >= :dataInicio AND m.dataHora <= :dataFim")
    List<MovimentoBancario> findByContaIdAndDataHoraBetween(
        @Param("contaId") UUID contaId,
        @Param("dataInicio") LocalDateTime dataInicio,
        @Param("dataFim") LocalDateTime dataFim
    );
    
    @Query("SELECT SUM(CASE WHEN m.natureza = 'C' THEN m.valor ELSE 0 END) - " +
           "SUM(CASE WHEN m.natureza = 'D' THEN m.valor ELSE 0 END) " +
           "FROM MovimentoBancario m WHERE m.conta.id = :contaId " +
           "AND m.dataHora <= :dataHora")
    BigDecimal calcularSaldoAtePeriodo(@Param("contaId") UUID contaId, @Param("dataHora") LocalDateTime dataHora);
    
    @Query("SELECT m FROM MovimentoBancario m WHERE m.conta.id = :contaId " +
           "AND m.valor >= :valorMinimo AND m.valor <= :valorMaximo")
    List<MovimentoBancario> findByContaIdAndValorBetween(
        @Param("contaId") UUID contaId,
        @Param("valorMinimo") BigDecimal valorMinimo,
        @Param("valorMaximo") BigDecimal valorMaximo
    );
}
