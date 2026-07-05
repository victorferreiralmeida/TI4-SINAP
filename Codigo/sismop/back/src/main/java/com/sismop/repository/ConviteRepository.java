package com.sismop.repository;

import com.sismop.domain.entity.Convite;
import com.sismop.domain.enums.StatusConvite;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ConviteRepository extends JpaRepository<Convite, UUID> {
    
    List<Convite> findByClienteId(UUID clienteId);
    
    List<Convite> findByStatus(StatusConvite status);
    
    Optional<Convite> findByIdExterno(String idExterno);
    
    @Query("SELECT c FROM Convite c WHERE c.cliente.id = :clienteId AND c.status = :status")
    List<Convite> findByClienteIdAndStatus(@Param("clienteId") UUID clienteId, @Param("status") StatusConvite status);
    
    @Query("SELECT c FROM Convite c WHERE c.dataExpiracao < :now AND c.status = 'PENDENTE'")
    List<Convite> findExpiredInvites(@Param("now") LocalDateTime now);
    
    @Query("SELECT COUNT(c) FROM Convite c WHERE c.cliente.id = :clienteId AND c.status = :status")
    long countByClienteIdAndStatus(@Param("clienteId") UUID clienteId, @Param("status") StatusConvite status);
}
