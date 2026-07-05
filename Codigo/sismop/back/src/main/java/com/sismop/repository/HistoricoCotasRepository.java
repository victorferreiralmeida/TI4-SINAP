package com.sismop.repository;

import com.sismop.domain.entity.HistoricoCotas;
import com.sismop.domain.entity.HistoricoCotasId;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface HistoricoCotasRepository extends JpaRepository<HistoricoCotas, HistoricoCotasId> {
    
    @Query("SELECT hc FROM HistoricoCotas hc WHERE hc.fundo.id = :fundoId ORDER BY hc.id.data DESC")
    List<HistoricoCotas> findByFundoIdOrderByDataDesc(@Param("fundoId") UUID fundoId);
    
    @Query("SELECT hc FROM HistoricoCotas hc WHERE hc.fundo.id = :fundoId AND hc.id.data BETWEEN :dataInicio AND :dataFim ORDER BY hc.id.data DESC")
    List<HistoricoCotas> findByFundoIdAndDataBetween(@Param("fundoId") UUID fundoId, 
                                                    @Param("dataInicio") LocalDate dataInicio, 
                                                    @Param("dataFim") LocalDate dataFim);
    
    @Query("SELECT hc FROM HistoricoCotas hc WHERE hc.fundo.id = :fundoId AND hc.id.data = :data")
    Optional<HistoricoCotas> findByFundoIdAndData(@Param("fundoId") UUID fundoId, @Param("data") LocalDate data);
    
    @Query("SELECT hc FROM HistoricoCotas hc WHERE hc.id.data = :data ORDER BY hc.fundo.nome")
    List<HistoricoCotas> findByDataOrderByFundoNome(@Param("data") LocalDate data);
    
    @Query("SELECT hc FROM HistoricoCotas hc WHERE hc.id.data BETWEEN :dataInicio AND :dataFim ORDER BY hc.id.data DESC, hc.fundo.nome")
    List<HistoricoCotas> findByDataBetweenOrderByDataDescFundoNome(@Param("dataInicio") LocalDate dataInicio, 
                                                                  @Param("dataFim") LocalDate dataFim);
    
    @Query("SELECT hc FROM HistoricoCotas hc WHERE hc.fundo.cnpjFundo = :cnpjFundo ORDER BY hc.id.data DESC")
    List<HistoricoCotas> findByFundoCnpjFundoOrderByDataDesc(@Param("cnpjFundo") String cnpjFundo);
    
    @Query("SELECT hc FROM HistoricoCotas hc WHERE hc.fonte = :fonte ORDER BY hc.id.data DESC")
    List<HistoricoCotas> findByFonteOrderByDataDesc(@Param("fonte") String fonte);
    
    @Query("SELECT hc FROM HistoricoCotas hc WHERE hc.obtencao = :obtencao ORDER BY hc.id.data DESC")
    List<HistoricoCotas> findByObtencaoOrderByDataDesc(@Param("obtencao") String obtencao);
    
    @Query("SELECT COUNT(hc) > 0 FROM HistoricoCotas hc WHERE hc.id.fundoId = :fundoId AND hc.id.data = :data")
    boolean existsByFundoIdAndData(@Param("fundoId") UUID fundoId, @Param("data") LocalDate data);
    
    @Query("SELECT hc FROM HistoricoCotas hc WHERE " +
           "LOWER(hc.fundo.nome) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(hc.fundo.cnpjFundo) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(hc.fonte) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(hc.obtencao) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "CAST(hc.id.data AS string) LIKE CONCAT('%', :search, '%')")
    Page<HistoricoCotas> searchHistorico(@Param("search") String search, Pageable pageable);
}
