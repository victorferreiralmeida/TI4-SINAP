package com.sismop.repository;

import com.sismop.domain.entity.Usuario;
import com.sismop.domain.enums.StatusUsuario;
import com.sismop.domain.enums.TipoUsuario;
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
public interface UsuarioRepository extends JpaRepository<Usuario, UUID> {
    
    Optional<Usuario> findByEmail(String email);
    
    Optional<Usuario> findByEmailAndStatus(String email, StatusUsuario status);
    
    List<Usuario> findByTipo(TipoUsuario tipo);
    
    List<Usuario> findByStatus(StatusUsuario status);
    
    boolean existsByEmail(String email);
    
    @Query("SELECT u FROM Usuario u WHERE u.nome ILIKE %:nome%")
    List<Usuario> findByNomeContainingIgnoreCase(@Param("nome") String nome);
    
    @Query("SELECT COUNT(u) FROM Usuario u WHERE u.tipo = :tipo AND u.status = :status")
    long countByTipoAndStatus(@Param("tipo") TipoUsuario tipo, @Param("status") StatusUsuario status);
    
    @Query("SELECT u FROM Usuario u WHERE " +
           "LOWER(u.nome) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(u.email) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(CAST(u.tipo AS string)) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(CAST(u.status AS string)) LIKE LOWER(CONCAT('%', :search, '%'))")
    Page<Usuario> searchUsuarios(@Param("search") String search, Pageable pageable);
}
