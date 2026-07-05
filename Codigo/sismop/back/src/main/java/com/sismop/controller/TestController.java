package com.sismop.controller;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/v1/test")
public class TestController {
    
    @GetMapping("/all")
    public String allAccess() {
        return "Conteúdo público.";
    }
    
    @GetMapping("/user")
    @PreAuthorize("hasRole('CLIENTE') or hasRole('BACKOFFICE')")
    public String userAccess() {
        return "Conteúdo de usuário.";
    }
    
    @GetMapping("/backoffice")
    @PreAuthorize("hasRole('BACKOFFICE')")
    public String backofficeAccess() {
        return "Conteúdo do backoffice.";
    }
}
