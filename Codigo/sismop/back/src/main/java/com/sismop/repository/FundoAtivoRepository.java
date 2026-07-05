package com.sismop.repository;

import com.sismop.domain.entity.FundoAtivo;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface FundoAtivoRepository extends JpaRepository<FundoAtivo, UUID> {
    
    Optional<FundoAtivo> findByCnpjFundo(String cnpjFundo);
    
    boolean existsByCnpjFundo(String cnpjFundo);
    
    @Query("SELECT f FROM FundoAtivo f WHERE f.nome ILIKE %:nome%")
    List<FundoAtivo> findByNomeContainingIgnoreCase(@Param("nome") String nome);
    
    @Query("SELECT f FROM FundoAtivo f WHERE f.administrador ILIKE %:administrador%")
    List<FundoAtivo> findByAdministradorContainingIgnoreCase(@Param("administrador") String administrador);
    
    @Query("SELECT f FROM FundoAtivo f WHERE f.classe = :classe")
    List<FundoAtivo> findByClasse(@Param("classe") String classe);
    
    @Query("SELECT f FROM FundoAtivo f WHERE " +
           "LOWER(f.nome) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(f.cnpjFundo) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(f.administrador) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(f.classe) LIKE LOWER(CONCAT('%', :search, '%'))")
    Page<FundoAtivo> searchFundos(@Param("search") String search, Pageable pageable);
}
