package com.sismop.repository;

import com.sismop.domain.entity.ContaBancaria;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ContaBancariaRepository extends JpaRepository<ContaBancaria, UUID> {
    
    List<ContaBancaria> findByClienteId(UUID clienteId);
    
    List<ContaBancaria> findByBancoId(UUID bancoId);
    
    List<ContaBancaria> findByAgenciaId(UUID agenciaId);
    
    List<ContaBancaria> findByAtiva(Boolean ativa);
    
    @Query("SELECT c FROM ContaBancaria c WHERE c.banco.compe = :compe AND c.agencia.numero = :agencia AND c.numero = :numero")
    Optional<ContaBancaria> findByBancoCompeAndAgenciaNumeroAndNumero(
        @Param("compe") String compe, 
        @Param("agencia") String agencia, 
        @Param("numero") String numero
    );
    
    @Query("SELECT c FROM ContaBancaria c WHERE c.cliente.id = :clienteId AND c.ativa = :ativa")
    List<ContaBancaria> findByClienteIdAndAtiva(@Param("clienteId") UUID clienteId, @Param("ativa") Boolean ativa);
    
    @Query("SELECT c FROM ContaBancaria c WHERE c.tipo = :tipo")
    List<ContaBancaria> findByTipo(@Param("tipo") String tipo);
    
    @Query("SELECT DISTINCT c FROM ContaBancaria c " +
           "JOIN c.contaProjetos cp " +
           "WHERE cp.projeto.id = :projetoId")
    List<ContaBancaria> findByProjetoId(@Param("projetoId") UUID projetoId);
    
    @Query("SELECT DISTINCT c FROM ContaBancaria c " +
           "LEFT JOIN FETCH c.contaFundos cf " +
           "LEFT JOIN FETCH c.historicosPoupanca hcp " +
           "WHERE c.cliente.id = :clienteId")
    List<ContaBancaria> findByClienteIdWithCategoria(@Param("clienteId") UUID clienteId);
}
