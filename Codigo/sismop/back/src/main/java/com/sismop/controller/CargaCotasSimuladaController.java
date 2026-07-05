package com.sismop.controller;

import com.sismop.dto.request.CargaCotasRequest;
import com.sismop.dto.response.CargaCotasResponse;
import com.sismop.service.CargaCotasSimuladaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/v1/cargas-cotas-simuladas")
@Tag(name = "Cargas de Cotas Simuladas", description = "Endpoints para cargas simuladas de cotas (apenas para testes e demonstrações)")
@SecurityRequirement(name = "bearerAuth")
public class CargaCotasSimuladaController {
    
    @Autowired
    private CargaCotasSimuladaService cargaCotasSimuladaService;
    
    @PostMapping("/iniciar")
    @Operation(summary = "Iniciar carga simulada de cotas")
    @PreAuthorize("hasRole('BACKOFFICE')")
    public ResponseEntity<CargaCotasResponse> iniciarCargaSimulada(@Valid @RequestBody CargaCotasRequest request) {
        CargaCotasResponse response = cargaCotasSimuladaService.iniciarCargaSimulada(request);
        return ResponseEntity.ok(response);
    }
}
