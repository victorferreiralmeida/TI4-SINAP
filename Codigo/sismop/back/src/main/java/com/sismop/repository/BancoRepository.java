package com.sismop.repository;

import com.sismop.domain.entity.Banco;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface BancoRepository extends JpaRepository<Banco, UUID> {
    
    Optional<Banco> findByIspb(String ispb);
    
    Optional<Banco> findByCompe(String compe);
    
    boolean existsByIspb(String ispb);
    
    boolean existsByCompe(String compe);
    
    @Query("SELECT b FROM Banco b WHERE b.nome ILIKE %:nome%")
    List<Banco> findByNomeContainingIgnoreCase(@Param("nome") String nome);
    
    Optional<Banco> findByCnpj(String cnpj);
}
