package com.sismop.repository;

import com.sismop.domain.entity.CargaCotas;
import com.sismop.domain.enums.StatusCarga;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Repository
public interface CargaCotasRepository extends JpaRepository<CargaCotas, UUID> {
    
    List<CargaCotas> findByTipoCargaOrderByDataInicioDesc(String tipoCarga);
    
    List<CargaCotas> findByStatusOrderByDataInicioDesc(StatusCarga status);
    
    @Query("SELECT c FROM CargaCotas c WHERE c.dataInicio BETWEEN :dataInicio AND :dataFim ORDER BY c.dataInicio DESC")
    List<CargaCotas> findByDataInicioBetween(@Param("dataInicio") LocalDateTime dataInicio, 
                                           @Param("dataFim") LocalDateTime dataFim);
    
    @Query("SELECT c FROM CargaCotas c WHERE c.status = 'EM_PROCESSAMENTO'")
    List<CargaCotas> findCargasEmProcessamento();
    
    Page<CargaCotas> findAllByOrderByDataInicioDesc(Pageable pageable);
    
    @Query("SELECT c FROM CargaCotas c WHERE " +
           "LOWER(c.tipoCarga) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(CAST(c.status AS string)) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(c.mensagem) LIKE LOWER(CONCAT('%', :search, '%'))")
    Page<CargaCotas> searchCargas(@Param("search") String search, Pageable pageable);
}
