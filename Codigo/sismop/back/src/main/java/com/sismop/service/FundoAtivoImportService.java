package com.sismop.service;

import com.sismop.domain.entity.FundoAtivo;
import com.sismop.dto.response.ImportResultResponse;
import com.sismop.repository.FundoAtivoRepository;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;

/**
 * Service to import FundoAtivo entities from CSV files.
 * Expected CSV format: nome_ativo,cnpj_ativo,cod_anbima,url_cota_fundo,url_cota_cvm,url_cota_anbima
 */
@Service
@Transactional
public class FundoAtivoImportService {
    
    private static final Logger logger = LoggerFactory.getLogger(FundoAtivoImportService.class);
    
    @Autowired
    private FundoAtivoRepository fundoAtivoRepository;
    
    /**
     * Import fundos from CSV file.
     * 
     * CSV Format: nome_ativo,cnpj_ativo,cod_anbima,url_cota_fundo,url_cota_cvm,url_cota_anbima
     * 
     * @param file CSV file to import
     * @param updateExisting if true, updates existing funds; if false, skips them
     * @return import result with statistics
     */
    public ImportResultResponse importFromCsv(MultipartFile file, boolean updateExisting) {
        ImportResultResponse result = new ImportResultResponse();
        
        logger.info("Starting CSV import. Update existing: {}", updateExisting);
        
        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8));
             CSVParser csvParser = new CSVParser(reader, 
                CSVFormat.DEFAULT.builder()
                    .setHeader()
                    .setSkipHeaderRecord(true)
                    .setIgnoreEmptyLines(true)
                    .setTrim(true)
                    .build())) {
            
            int lineNumber = 1; // Start at 1 (header is 0)
            
            for (CSVRecord record : csvParser) {
                lineNumber++;
                try {
                    processRecord(record, lineNumber, updateExisting, result);
                } catch (Exception e) {
                    logger.error("Error processing line {}: {}", lineNumber, e.getMessage(), e);
                    result.addError(String.valueOf(lineNumber), e.getMessage());
                }
            }
            
        } catch (Exception e) {
            logger.error("Error reading CSV file: {}", e.getMessage(), e);
            result.addError("Arquivo", "Erro ao ler arquivo CSV: " + e.getMessage());
        }
        
        logger.info("CSV import completed. Total: {}, Imported: {}, Ignored: {}, Errors: {}",
                   result.getTotalLinhas(), result.getTotalImportados(), 
                   result.getTotalIgnorados(), result.getTotalErros());
        
        return result;
    }
    
    private void processRecord(CSVRecord record, int lineNumber, boolean updateExisting, 
                              ImportResultResponse result) {
        // Extract fields from CSV
        String nomeAtivo = getField(record, "nome_ativo");
        String cnpjAtivo = getField(record, "cnpj_ativo");
        String codAnbima = getField(record, "cod_anbima");
        String urlCotaAnbima = getField(record, "url_cota_anbima");
        
        // Validate required fields
        if (nomeAtivo == null || nomeAtivo.trim().isEmpty()) {
            result.addError(String.valueOf(lineNumber), "Nome do ativo está vazio");
            return;
        }
        
        if (cnpjAtivo == null || cnpjAtivo.trim().isEmpty()) {
            result.addError(String.valueOf(lineNumber), "CNPJ está vazio para " + nomeAtivo);
            return;
        }
        
        // Clean CNPJ (remove any formatting)
        cnpjAtivo = cnpjAtivo.replaceAll("[^0-9]", "");
        
        // Pad with leading zeros if less than 14 digits
        if (cnpjAtivo.length() < 14) {
            cnpjAtivo = String.format("%014d", Long.parseLong(cnpjAtivo));
            logger.debug("CNPJ padded with leading zeros for {}: {}", nomeAtivo, cnpjAtivo);
        }
        
        if (cnpjAtivo.length() != 14) {
            result.addError(String.valueOf(lineNumber), 
                "CNPJ inválido para " + nomeAtivo + " (deve ter até 14 dígitos, tem " + cnpjAtivo.length() + ")");
            return;
        }
        
        // Check if fund already exists
        FundoAtivo fundo = fundoAtivoRepository.findByCnpjFundo(cnpjAtivo).orElse(null);
        
        if (fundo != null && !updateExisting) {
            result.addIgnored(nomeAtivo, "Fundo já existe (CNPJ: " + cnpjAtivo + ")");
            return;
        }
        
        // Create or update fund
        if (fundo == null) {
            fundo = new FundoAtivo();
            fundo.setCnpjFundo(cnpjAtivo);
        }
        
        // Set/update fields
        fundo.setNome(nomeAtivo.trim());
        fundo.setCodigoAnbima(codAnbima != null && !codAnbima.trim().isEmpty() ? codAnbima.trim() : null);
        fundo.setUrlCotaAnbima(urlCotaAnbima != null && !urlCotaAnbima.trim().isEmpty() ? urlCotaAnbima.trim() : null);
        
        // Detect if it's a CEF fund based on name
        boolean isCef = nomeAtivo.toUpperCase().contains("CAIXA") || 
                       nomeAtivo.toUpperCase().contains("CEF") ||
                       nomeAtivo.toUpperCase().contains("FIC FIF GIRO");
        fundo.setIsCef(isCef);
        
        try {
            fundoAtivoRepository.save(fundo);
            result.addSuccess(nomeAtivo);
            logger.debug("Imported/Updated fund: {} (CNPJ: {})", nomeAtivo, cnpjAtivo);
        } catch (Exception e) {
            logger.error("Error saving fund {}: {}", nomeAtivo, e.getMessage(), e);
            result.addError(String.valueOf(lineNumber), "Erro ao salvar " + nomeAtivo + ": " + e.getMessage());
        }
    }
    
    private String getField(CSVRecord record, String fieldName) {
        try {
            String value = record.get(fieldName);
            return value != null && !value.trim().isEmpty() ? value.trim() : null;
        } catch (IllegalArgumentException e) {
            // Field doesn't exist in CSV
            return null;
        }
    }
}

