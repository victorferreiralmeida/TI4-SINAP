package com.sismop.dto.response;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

public class ScraperResultResponse {
    
    private int totalProcessed;
    private int totalSuccess;
    private int totalFailed;
    private int totalAlreadyExists;
    private List<CotaResult> results = new ArrayList<>();
    private List<String> errors = new ArrayList<>();
    
    public ScraperResultResponse() {}
    
    public void addSuccess(String fundoNome, BigDecimal valor, LocalDate data) {
        results.add(new CotaResult(fundoNome, valor, data, true, null));
        totalSuccess++;
        totalProcessed++;
    }
    
    public void addFailure(String fundoNome, LocalDate data, String error) {
        results.add(new CotaResult(fundoNome, null, data, false, error));
        errors.add(error);
        totalFailed++;
        totalProcessed++;
    }
    
    public void addAlreadyExists(String fundoNome, LocalDate data) {
        results.add(new CotaResult(fundoNome, null, data, true, "Já existe"));
        totalAlreadyExists++;
        totalProcessed++;
    }
    
    // Getters and Setters
    public int getTotalProcessed() {
        return totalProcessed;
    }
    
    public void setTotalProcessed(int totalProcessed) {
        this.totalProcessed = totalProcessed;
    }
    
    public int getTotalSuccess() {
        return totalSuccess;
    }
    
    public void setTotalSuccess(int totalSuccess) {
        this.totalSuccess = totalSuccess;
    }
    
    public int getTotalFailed() {
        return totalFailed;
    }
    
    public void setTotalFailed(int totalFailed) {
        this.totalFailed = totalFailed;
    }
    
    public int getTotalAlreadyExists() {
        return totalAlreadyExists;
    }
    
    public void setTotalAlreadyExists(int totalAlreadyExists) {
        this.totalAlreadyExists = totalAlreadyExists;
    }
    
    public List<CotaResult> getResults() {
        return results;
    }
    
    public void setResults(List<CotaResult> results) {
        this.results = results;
    }
    
    public List<String> getErrors() {
        return errors;
    }
    
    public void setErrors(List<String> errors) {
        this.errors = errors;
    }
    
    public static class CotaResult {
        private String fundoNome;
        private BigDecimal valorCota;
        private LocalDate data;
        private boolean success;
        private String message;
        
        public CotaResult() {}
        
        public CotaResult(String fundoNome, BigDecimal valorCota, LocalDate data, boolean success, String message) {
            this.fundoNome = fundoNome;
            this.valorCota = valorCota;
            this.data = data;
            this.success = success;
            this.message = message;
        }
        
        // Getters and Setters
        public String getFundoNome() {
            return fundoNome;
        }
        
        public void setFundoNome(String fundoNome) {
            this.fundoNome = fundoNome;
        }
        
        public BigDecimal getValorCota() {
            return valorCota;
        }
        
        public void setValorCota(BigDecimal valorCota) {
            this.valorCota = valorCota;
        }
        
        public LocalDate getData() {
            return data;
        }
        
        public void setData(LocalDate data) {
            this.data = data;
        }
        
        public boolean isSuccess() {
            return success;
        }
        
        public void setSuccess(boolean success) {
            this.success = success;
        }
        
        public String getMessage() {
            return message;
        }
        
        public void setMessage(String message) {
            this.message = message;
        }
    }
}


