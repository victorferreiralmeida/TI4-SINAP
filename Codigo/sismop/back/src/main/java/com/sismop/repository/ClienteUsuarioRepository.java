package com.sismop.repository;

import com.sismop.domain.entity.ClienteUsuario;
import com.sismop.domain.entity.ClienteUsuarioId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ClienteUsuarioRepository extends JpaRepository<ClienteUsuario, ClienteUsuarioId> {
    
    @Query("SELECT cu FROM ClienteUsuario cu WHERE cu.cliente.id = :clienteId AND cu.usuario.id = :usuarioId")
    Optional<ClienteUsuario> findByClienteIdAndUsuarioId(
            @Param("clienteId") UUID clienteId, 
            @Param("usuarioId") UUID usuarioId);
    
    @Query("SELECT cu FROM ClienteUsuario cu WHERE cu.cliente.id = :clienteId")
    List<ClienteUsuario> findByClienteId(@Param("clienteId") UUID clienteId);
    
    @Query("SELECT cu FROM ClienteUsuario cu WHERE cu.usuario.id = :usuarioId")
    List<ClienteUsuario> findByUsuarioId(@Param("usuarioId") UUID usuarioId);
    
    @Query("SELECT cu FROM ClienteUsuario cu WHERE cu.usuario.id = :usuarioId AND cu.ativo = true")
    List<ClienteUsuario> findByUsuarioIdAndAtivoTrue(@Param("usuarioId") UUID usuarioId);
    
    @Query("SELECT cu FROM ClienteUsuario cu WHERE cu.cliente.id = :clienteId AND cu.ativo = true")
    List<ClienteUsuario> findByClienteIdAndAtivoTrue(@Param("clienteId") UUID clienteId);
    
    @Query("SELECT COUNT(cu) FROM ClienteUsuario cu WHERE cu.cliente.id = :clienteId AND cu.ativo = true")
    long countByClienteIdAndAtivoTrue(@Param("clienteId") UUID clienteId);
    
    @Query("SELECT COUNT(cu) FROM ClienteUsuario cu WHERE cu.usuario.id = :usuarioId AND cu.ativo = true")
    long countByUsuarioIdAndAtivoTrue(@Param("usuarioId") UUID usuarioId);
}

