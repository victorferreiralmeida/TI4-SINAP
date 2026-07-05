package com.sismop.repository;

import com.sismop.domain.entity.AgenciaBancaria;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface AgenciaBancariaRepository extends JpaRepository<AgenciaBancaria, UUID> {
    
    List<AgenciaBancaria> findByBancoId(UUID bancoId);
    
    @Query("SELECT a FROM AgenciaBancaria a WHERE a.banco.id = :bancoId AND a.numero = :numero")
    Optional<AgenciaBancaria> findByBancoIdAndNumero(@Param("bancoId") UUID bancoId, @Param("numero") String numero);
    
    @Query("SELECT a FROM AgenciaBancaria a WHERE a.banco.compe = :compe AND a.numero = :numero")
    Optional<AgenciaBancaria> findByBancoCompeAndNumero(@Param("compe") String compe, @Param("numero") String numero);
    
    @Query("SELECT COUNT(a) FROM AgenciaBancaria a WHERE a.banco.id = :bancoId")
    long countByBancoId(@Param("bancoId") UUID bancoId);
}
