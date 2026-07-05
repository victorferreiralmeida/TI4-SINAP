package com.sismop.repository;

import com.sismop.domain.entity.DiaUtil;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface DiaUtilRepository extends JpaRepository<DiaUtil, LocalDate> {
    
    Optional<DiaUtil> findByDiaCorrente(LocalDate diaCorrente);
    
    @Query("SELECT d FROM DiaUtil d WHERE d.diaCorrente BETWEEN :inicio AND :fim ORDER BY d.diaCorrente")
    List<DiaUtil> findByDiaCorrenteBetween(@Param("inicio") LocalDate inicio, @Param("fim") LocalDate fim);
    
    @Query("SELECT d FROM DiaUtil d WHERE d.isFeriado = true AND d.diaCorrente BETWEEN :inicio AND :fim ORDER BY d.diaCorrente")
    List<DiaUtil> findFeriadosBetween(@Param("inicio") LocalDate inicio, @Param("fim") LocalDate fim);
}


