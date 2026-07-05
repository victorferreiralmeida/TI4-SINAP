package com.sismop.controller;

import com.sismop.domain.entity.Usuario;
import com.sismop.domain.enums.StatusUsuario;
import com.sismop.domain.enums.TipoUsuario;
import com.sismop.dto.request.LoginRequest;
import com.sismop.dto.request.SignupRequest;
import com.sismop.dto.response.JwtResponse;
import com.sismop.dto.response.JwtValidationResponse;
import com.sismop.dto.response.MessageResponse;
import com.sismop.repository.ClienteUsuarioRepository;
import com.sismop.repository.UsuarioRepository;
import com.sismop.security.JwtUtils;
import com.sismop.service.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/v1/auth")
@Tag(name = "Autenticação", description = "API de autenticação e autorização")
public class AuthController {
    
    @Autowired
    AuthenticationManager authenticationManager;
    
    @Autowired
    UsuarioRepository usuarioRepository;
    
    @Autowired
    ClienteUsuarioRepository clienteUsuarioRepository;
    
    @Autowired
    PasswordEncoder encoder;
    
    @Autowired
    JwtUtils jwtUtils;
    
    @PostMapping("/signin")
    @Operation(summary = "Fazer login", description = "Autentica um usuário e retorna um token JWT")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Login realizado com sucesso"),
        @ApiResponse(responseCode = "401", description = "Credenciais inválidas")
    })
    public ResponseEntity<?> authenticateUser(@Valid @RequestBody LoginRequest loginRequest) {
        
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.getEmail(), loginRequest.getPassword()));
        
        SecurityContextHolder.getContext().setAuthentication(authentication);
        
        UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
        List<String> roles = userPrincipal.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.toList());
        
        
        Usuario usuario = usuarioRepository.findByEmail(loginRequest.getEmail())
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));
        
        // Verificar se usuário CLIENTE está ativo no ClienteUsuario
        if (usuario.getTipo() == TipoUsuario.CLIENTE) {
            var clienteUsuarios = clienteUsuarioRepository.findByUsuarioIdAndAtivoTrue(usuario.getId());
            if (clienteUsuarios.isEmpty()) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(new MessageResponse("Erro: Seu acesso ao sistema foi desativado. Entre em contato com o administrador."));
            }
        }
        
        // Gera JWT com role incluído
        String jwt = jwtUtils.generateJwtToken(loginRequest.getEmail(), usuario.getTipo().name());
        
        return ResponseEntity.ok(new JwtResponse(jwt,
                userPrincipal.getId(),
                userPrincipal.getNome(),
                userPrincipal.getEmail(),
                usuario.getTipo(),
                roles));
    }
    
    @PostMapping("/signup")
    @Operation(summary = "Registrar usuário", description = "Registra um novo usuário no sistema")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Usuário registrado com sucesso"),
        @ApiResponse(responseCode = "400", description = "Dados inválidos ou email já em uso")
    })
    public ResponseEntity<?> registerUser(@Valid @RequestBody SignupRequest signUpRequest) {
        if (usuarioRepository.existsByEmail(signUpRequest.getEmail())) {
            return ResponseEntity
                    .badRequest()
                    .body(new MessageResponse("Erro: Email já está em uso!"));
        }
        
        
        Usuario usuario = new Usuario(signUpRequest.getNome(),
                signUpRequest.getEmail(),
                encoder.encode(signUpRequest.getPassword()),
                signUpRequest.getTipo());
        
        usuario.setTelefone(signUpRequest.getTelefone());
        usuario.setStatus(StatusUsuario.ATIVO);
        
        usuarioRepository.save(usuario);
        
        return ResponseEntity.ok(new MessageResponse("Usuário registrado com sucesso!"));
    }
    
    @PostMapping("/validate")
    @Operation(summary = "Validar token JWT", description = "Valida se um token JWT é válido e não expirou")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Token válido"),
        @ApiResponse(responseCode = "403", description = "Token inválido ou expirado")
    })
    public ResponseEntity<?> validateToken(
            @Parameter(description = "Token JWT para validação") 
            @RequestHeader("Authorization") String authorizationHeader) {
        
        try {
            if (authorizationHeader == null || !authorizationHeader.startsWith("Bearer ")) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(new MessageResponse("Erro: Token não fornecido ou formato inválido"));
            }
            
            String token = authorizationHeader.substring(7);
            
            if (jwtUtils.validateJwtToken(token)) {
                String email = jwtUtils.getEmailFromJwtToken(token);
                String role = jwtUtils.getRoleFromJwtToken(token);
                
                Usuario usuario = usuarioRepository.findByEmailAndStatus(email, StatusUsuario.ATIVO)
                        .orElse(null);
                
                if (usuario != null) {
                    // Verificar se usuário CLIENTE está ativo no ClienteUsuario
                    if (usuario.getTipo() == TipoUsuario.CLIENTE) {
                        var clienteUsuarios = clienteUsuarioRepository.findByUsuarioIdAndAtivoTrue(usuario.getId());
                        if (clienteUsuarios.isEmpty()) {
                            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                                    .body(new MessageResponse("Erro: Seu acesso ao sistema foi desativado. Entre em contato com o administrador."));
                        }
                    }
                    
                    // Cria resposta estruturada com informações do token
                    JwtValidationResponse response = new JwtValidationResponse(
                        true, 
                        "Token válido", 
                        email, 
                        role, 
                        usuario.getTipo().name()
                    );
                    
                    return ResponseEntity.ok(response);
                } else {
                    return ResponseEntity.status(HttpStatus.FORBIDDEN)
                            .body(new MessageResponse("Erro: Usuário não encontrado ou inativo"));
                }
            } else {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(new MessageResponse("Erro: Token inválido"));
            }
            
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(new MessageResponse("Erro: Token inválido ou expirado"));
        }
    }
}
