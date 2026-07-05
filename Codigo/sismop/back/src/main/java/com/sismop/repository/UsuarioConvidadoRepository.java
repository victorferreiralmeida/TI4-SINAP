package com.sismop.repository;

import com.sismop.domain.entity.UsuarioConvidado;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface UsuarioConvidadoRepository extends JpaRepository<UsuarioConvidado, UUID> {
    
    Optional<UsuarioConvidado> findByEmail(String email);
    
    Optional<UsuarioConvidado> findByTokenAtivacao(String tokenAtivacao);
    
    boolean existsByEmail(String email);
    
    List<UsuarioConvidado> findByClienteId(UUID clienteId);
    
    List<UsuarioConvidado> findByClienteIdAndAceito(UUID clienteId, Boolean aceito);
    
    List<UsuarioConvidado> findByAceito(Boolean aceito);
}

