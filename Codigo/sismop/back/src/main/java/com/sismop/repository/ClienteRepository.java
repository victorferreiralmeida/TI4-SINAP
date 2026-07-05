package com.sismop.repository;

import com.sismop.domain.entity.Cliente;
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
public interface ClienteRepository extends JpaRepository<Cliente, UUID> {
    
    Optional<Cliente> findByCnpj(String cnpj);
    
    boolean existsByCnpj(String cnpj);
    
    @Query("SELECT c FROM Cliente c WHERE c.razaoSocial ILIKE %:razaoSocial%")
    List<Cliente> findByRazaoSocialContainingIgnoreCase(@Param("razaoSocial") String razaoSocial);
    
    @Query("SELECT c FROM Cliente c WHERE c.inscricaoEstadual = :ie")
    List<Cliente> findByInscricaoEstadual(@Param("ie") String inscricaoEstadual);
    
    @Query("SELECT DISTINCT c FROM Cliente c " +
           "JOIN c.clienteUsuarios cu " +
           "WHERE cu.usuario.id = :usuarioId AND cu.ativo = true")
    List<Cliente> findByUsuarioId(@Param("usuarioId") UUID usuarioId);
    
    @Query("SELECT c FROM Cliente c WHERE " +
           "LOWER(c.razaoSocial) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(c.cnpj) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(c.inscricaoEstadual) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(c.endereco) LIKE LOWER(CONCAT('%', :search, '%'))")
    Page<Cliente> searchClientes(@Param("search") String search, Pageable pageable);
}
