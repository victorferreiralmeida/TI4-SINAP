package com.sismop.repository;

import com.sismop.domain.entity.Projeto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Repository
public interface ProjetoRepository extends JpaRepository<Projeto, UUID> {
    
    List<Projeto> findByClienteId(UUID clienteId);
    
    @Query("SELECT p FROM Projeto p WHERE p.nome ILIKE %:nome%")
    List<Projeto> findByNomeContainingIgnoreCase(@Param("nome") String nome);
    
    List<Projeto> findBySituacao(String situacao);
    
    List<Projeto> findByIdCoordenador(UUID idCoordenador);
    
    @Query("SELECT p FROM Projeto p WHERE p.dataInicio >= :dataInicio AND p.dataInicio <= :dataFim")
    List<Projeto> findByDataInicioBetween(@Param("dataInicio") LocalDate dataInicio, @Param("dataFim") LocalDate dataFim);
    
    @Query("SELECT p FROM Projeto p WHERE p.cliente.id = :clienteId AND p.situacao = :situacao")
    List<Projeto> findByClienteIdAndSituacao(@Param("clienteId") UUID clienteId, @Param("situacao") String situacao);
    
    @Query("SELECT COUNT(p) FROM Projeto p WHERE p.cliente.id = :clienteId")
    long countByClienteId(@Param("clienteId") UUID clienteId);
}
