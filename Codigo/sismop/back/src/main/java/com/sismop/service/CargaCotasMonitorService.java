package com.sismop.service;

import com.sismop.domain.entity.CargaCotas;
import com.sismop.domain.enums.StatusCarga;
import com.sismop.repository.CargaCotasRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
@Transactional
public class CargaCotasMonitorService {
    
    @Autowired
    private CargaCotasRepository cargaCotasRepository;
    
    /**
     * Monitora cargas em processamento e marca como falha aquelas que estão
     * há mais de 10 minutos em processamento (possível travamento)
     */
    @Scheduled(fixedRate = 300000) // Executa a cada 5 minutos
    public void monitorarCargasTravadas() {
        List<CargaCotas> cargasEmProcessamento = cargaCotasRepository.findCargasEmProcessamento();
        
        LocalDateTime agora = LocalDateTime.now();
        
        for (CargaCotas carga : cargasEmProcessamento) {
            long minutosEmProcessamento = ChronoUnit.MINUTES.between(carga.getDataInicio(), agora);
            
            // Se está há mais de 10 minutos em processamento, marca como falha
            if (minutosEmProcessamento > 10) {
                carga.setStatus(StatusCarga.FALHA);
                carga.setMensagem("Carga travada detectada - processamento interrompido após " + 
                                minutosEmProcessamento + " minutos. Possível erro no processamento assíncrono.");
                carga.setDataFim(agora);
                cargaCotasRepository.save(carga);
                
                System.out.println("Carga travada detectada e corrigida: " + carga.getId() + 
                                 " - Tipo: " + carga.getTipoCarga() + 
                                 " - Tempo em processamento: " + minutosEmProcessamento + " minutos");
            }
        }
    }
    
    /**
     * Método manual para forçar a correção de cargas travadas
     */
    public void corrigirCargasTravadas() {
        monitorarCargasTravadas();
    }
    
    /**
     * Método para cancelar uma carga específica que está travada
     */
    public void cancelarCargaTravada(String cargaId) {
        try {
            CargaCotas carga = cargaCotasRepository.findById(java.util.UUID.fromString(cargaId))
                    .orElseThrow(() -> new IllegalArgumentException("Carga não encontrada"));
            
            if (carga.getStatus() == StatusCarga.EM_PROCESSAMENTO) {
                carga.setStatus(StatusCarga.FALHA);
                carga.setMensagem("Carga cancelada manualmente - processamento interrompido.");
                carga.setDataFim(LocalDateTime.now());
                cargaCotasRepository.save(carga);
                
                System.out.println("Carga cancelada manualmente: " + carga.getId());
            }
        } catch (Exception e) {
            System.err.println("Erro ao cancelar carga: " + e.getMessage());
        }
    }
}
