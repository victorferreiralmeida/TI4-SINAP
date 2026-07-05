package com.sismop.controller;

import com.sismop.domain.entity.Banco;
import com.sismop.dto.request.BancoRequest;
import com.sismop.dto.response.BancoResponse;
import com.sismop.dto.response.MessageResponse;
import com.sismop.repository.BancoRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/v1/bancos")
@Tag(name = "Bancos", description = "Endpoints para gerenciamento de bancos")
@SecurityRequirement(name = "bearerAuth")
public class BancoController {
    
    @Autowired
    private BancoRepository bancoRepository;
    
    
    @GetMapping
    @Operation(summary = "Listar todos os bancos")
    public ResponseEntity<List<BancoResponse>> getAllBancos() {
        List<BancoResponse> bancos = bancoRepository.findAll()
            .stream()
            .map(BancoResponse::new)
            .collect(Collectors.toList());
        return ResponseEntity.ok(bancos);
    }
    
    @GetMapping("/{id}")
    @Operation(summary = "Buscar banco por ID")
    public ResponseEntity<?> getBancoById(@PathVariable UUID id) {
        return bancoRepository.findById(id)
            .map(banco -> ResponseEntity.ok(new BancoResponse(banco)))
            .orElse(ResponseEntity.notFound().build());
    }
    
    @GetMapping("/compe/{compe}")
    @Operation(summary = "Buscar banco por código COMPE")
    public ResponseEntity<?> getBancoByCompe(@PathVariable String compe) {
        return bancoRepository.findByCompe(compe)
            .map(banco -> ResponseEntity.ok(new BancoResponse(banco)))
            .orElse(ResponseEntity.notFound().build());
    }
    
    @GetMapping("/search")
    @Operation(summary = "Buscar bancos por nome")
    public ResponseEntity<List<BancoResponse>> searchBancos(@RequestParam String nome) {
        List<BancoResponse> bancos = bancoRepository.findByNomeContainingIgnoreCase(nome)
            .stream()
            .map(BancoResponse::new)
            .collect(Collectors.toList());
        return ResponseEntity.ok(bancos);
    }
    
    @PostMapping
    @Operation(summary = "Criar novo banco")
    @PreAuthorize("hasRole('BACKOFFICE')")
    public ResponseEntity<?> createBanco(@Valid @RequestBody BancoRequest request) {
        // Verificar duplicação
        if (bancoRepository.existsByCompe(request.getCompe())) {
            return ResponseEntity.badRequest()
                .body(new MessageResponse("Já existe um banco com o código COMPE: " + request.getCompe()));
        }
        
        if (bancoRepository.existsByIspb(request.getIspb())) {
            return ResponseEntity.badRequest()
                .body(new MessageResponse("Já existe um banco com o ISPB: " + request.getIspb()));
        }
        
        Banco banco = new Banco();
        banco.setIspb(request.getIspb());
        banco.setCompe(request.getCompe());
        banco.setNome(request.getNome());
        banco.setCnpj(request.getCnpj());
        
        Banco savedBanco = bancoRepository.save(banco);
        
        return ResponseEntity.status(HttpStatus.CREATED).body(new BancoResponse(savedBanco));
    }
    
    @PutMapping("/{id}")
    @Operation(summary = "Atualizar banco")
    @PreAuthorize("hasRole('BACKOFFICE')")
    public ResponseEntity<?> updateBanco(@PathVariable UUID id, @Valid @RequestBody BancoRequest request) {
        return bancoRepository.findById(id)
            .map(banco -> {
                // Verificar duplicação ao atualizar
                if (!banco.getCompe().equals(request.getCompe()) && bancoRepository.existsByCompe(request.getCompe())) {
                    return ResponseEntity.badRequest()
                        .body(new MessageResponse("Já existe um banco com o código COMPE: " + request.getCompe()));
                }
                
                if (!banco.getIspb().equals(request.getIspb()) && bancoRepository.existsByIspb(request.getIspb())) {
                    return ResponseEntity.badRequest()
                        .body(new MessageResponse("Já existe um banco com o ISPB: " + request.getIspb()));
                }
                
                banco.setIspb(request.getIspb());
                banco.setCompe(request.getCompe());
                banco.setNome(request.getNome());
                banco.setCnpj(request.getCnpj());
                
                Banco updatedBanco = bancoRepository.save(banco);
                return ResponseEntity.ok(new BancoResponse(updatedBanco));
            })
            .orElse(ResponseEntity.notFound().build());
    }
    
    @DeleteMapping("/{id}")
    @Operation(summary = "Excluir banco")
    @PreAuthorize("hasRole('BACKOFFICE')")
    public ResponseEntity<?> deleteBanco(@PathVariable UUID id) {
        return bancoRepository.findById(id)
            .map(banco -> {
                bancoRepository.delete(banco);
                return ResponseEntity.ok(new MessageResponse("Banco excluído com sucesso"));
            })
            .orElse(ResponseEntity.notFound().build());
    }
}

