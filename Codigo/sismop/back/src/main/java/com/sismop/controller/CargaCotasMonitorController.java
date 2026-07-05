package com.sismop.controller;

import com.sismop.service.CargaCotasMonitorService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/v1/cargas-cotas/monitor")
@Tag(name = "Monitor de Cargas de Cotas", description = "Endpoints para Monitoração e correção de cargas travadas")
@SecurityRequirement(name = "bearerAuth")
public class CargaCotasMonitorController {
    
    @Autowired
    private CargaCotasMonitorService cargaCotasMonitorService;
    
    @PostMapping("/corrigir-travadas")
    @Operation(summary = "Corrigir cargas travadas", description = "Força a correção de cargas que estão em processamento há muito tempo")
    @PreAuthorize("hasRole('BACKOFFICE')")
    public ResponseEntity<String> corrigirCargasTravadas() {
        try {
            cargaCotasMonitorService.corrigirCargasTravadas();
            return ResponseEntity.ok("Monitoração executado com sucesso. Cargas travadas foram corrigidas.");
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body("Erro ao executar Monitoração: " + e.getMessage());
        }
    }
    
    @PostMapping("/cancelar/{cargaId}")
    @Operation(summary = "Cancelar carga específica", description = "Cancela uma carga específica que está travada")
    @PreAuthorize("hasRole('BACKOFFICE')")
    public ResponseEntity<String> cancelarCargaTravada(@PathVariable String cargaId) {
        try {
            cargaCotasMonitorService.cancelarCargaTravada(cargaId);
            return ResponseEntity.ok("Carga " + cargaId + " cancelada com sucesso.");
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body("Erro ao cancelar carga: " + e.getMessage());
        }
    }
}
