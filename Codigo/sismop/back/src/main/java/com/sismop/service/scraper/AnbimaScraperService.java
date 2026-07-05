package com.sismop.service.scraper;

import com.sismop.domain.entity.FundoAtivo;
import com.sismop.domain.entity.HistoricoCotas;
import com.sismop.domain.entity.HistoricoCotasId;
import com.sismop.dto.response.ScraperResultResponse;
import com.sismop.repository.FundoAtivoRepository;
import com.sismop.repository.HistoricoCotasRepository;
import com.sismop.service.BusinessDayService;
import io.github.bonigarcia.wdm.WebDriverManager;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;

/**
 * Service to scrape fund quotes from ANBIMA website.
 * Based on the Python script "BOT ANBIMA.py"
 */
@Service
public class AnbimaScraperService {
    
    private static final Logger logger = LoggerFactory.getLogger(AnbimaScraperService.class);
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    
    @Autowired
    private FundoAtivoRepository fundoAtivoRepository;
    
    @Autowired
    private HistoricoCotasRepository historicoCotasRepository;
    
    @Autowired
    private BusinessDayService businessDayService;
    
    /**
     * Scrapes quotes from ANBIMA for all funds that have an ANBIMA URL configured.
     * 
     * @return result with statistics and details
     */
    @Transactional
    public ScraperResultResponse scrapeQuotes() {
        ScraperResultResponse result = new ScraperResultResponse();
        LocalDate targetDate = businessDayService.getLastBusinessDay();
        
        logger.info("Starting ANBIMA scraper for date: {}", targetDate);
        
        // Get all funds with ANBIMA URL
        List<FundoAtivo> fundos = fundoAtivoRepository.findAll().stream()
                .filter(f -> f.getUrlCotaAnbima() != null && !f.getUrlCotaAnbima().isEmpty())
                .toList();
        
        if (fundos.isEmpty()) {
            logger.warn("No funds found with ANBIMA URL configured");
            return result;
        }
        
        logger.info("Found {} funds with ANBIMA URL configured", fundos.size());
        
        WebDriver driver = null;
        try {
            driver = createWebDriver();
            
            for (FundoAtivo fundo : fundos) {
                try {
                    processarFundo(driver, fundo, targetDate, result);
                } catch (Exception e) {
                    logger.error("Error processing fund {}: {}", fundo.getNome(), e.getMessage(), e);
                    result.addFailure(fundo.getNome(), targetDate, "Erro ao processar fundo: " + e.getMessage());
                }
            }
            
        } finally {
            if (driver != null) {
                driver.quit();
            }
        }
        
        logger.info("ANBIMA scraper completed. Processed: {}, Success: {}, Failed: {}, Already exists: {}",
                   result.getTotalProcessed(), result.getTotalSuccess(), 
                   result.getTotalFailed(), result.getTotalAlreadyExists());
        
        return result;
    }
    
    private WebDriver createWebDriver() {
        // WebDriverManager automatically downloads and configures the correct ChromeDriver version
        WebDriverManager.chromedriver().setup();
        
        ChromeOptions options = new ChromeOptions();
        options.addArguments("--headless");
        options.addArguments("--no-sandbox");
        options.addArguments("--disable-dev-shm-usage");
        options.addArguments("--disable-gpu");
        options.addArguments("--window-size=1920,1080");
        options.addArguments("--remote-allow-origins=*");
        
        return new ChromeDriver(options);
    }
    
    private void processarFundo(WebDriver driver, FundoAtivo fundo, LocalDate targetDate, ScraperResultResponse result) {
        logger.debug("Processing fund: {} ({})", fundo.getNome(), fundo.getCnpjFundo());
        
        // Check if quote already exists
        if (historicoCotasRepository.existsByFundoIdAndData(fundo.getId(), targetDate)) {
            logger.debug("Quote for fund {} on date {} already exists", fundo.getNome(), targetDate);
            result.addAlreadyExists(fundo.getNome(), targetDate);
            return;
        }
        
        try {
            driver.get(fundo.getUrlCotaAnbima());
            
            // Search for the quote in the table rows (first 5 rows as per Python script)
            BigDecimal cotaEncontrada = null;
            LocalDate dataEncontrada = null;
            
            for (int i = 1; i <= 5; i++) {
                try {
                    // XPath pattern from Python script:
                    // //*[@id="detalhes-do-fundo"]/div[3]/div/div/div/div/section/div/table/tbody/tr[{linha+1}]/td[1]
                    String dateXPath = String.format(
                        "//*[@id='detalhes-do-fundo']/div[3]/div/div/div/div/section/div/table/tbody/tr[%d]/td[1]", i);
                    String valueXPath = String.format(
                        "//*[@id='detalhes-do-fundo']/div[3]/div/div/div/div/section/div/table/tbody/tr[%d]/td[3]", i);
                    
                    WebElement dateElement = driver.findElement(By.xpath(dateXPath));
                    String dateText = dateElement.getText().trim();
                    
                    // Parse date from format dd/MM/yyyy to LocalDate
                    LocalDate rowDate = parseDate(dateText);
                    
                    if (rowDate == null) {
                        continue;
                    }
                    
                    // If date is before target, stop searching
                    if (rowDate.isBefore(targetDate)) {
                        break;
                    }
                    
                    // If found the target date, get the quote value
                    if (rowDate.equals(targetDate)) {
                        WebElement valueElement = driver.findElement(By.xpath(valueXPath));
                        String valueText = valueElement.getText().trim();
                        
                        // Clean up value: remove "R$" and convert comma to dot
                        valueText = valueText.replace("R$", "").replace(",", ".").trim();
                        cotaEncontrada = new BigDecimal(valueText);
                        dataEncontrada = rowDate;
                        break;
                    }
                    
                } catch (Exception e) {
                    logger.debug("Could not find row {} for fund {}: {}", i, fundo.getNome(), e.getMessage());
                    break;
                }
            }
            
            // Save quote if found
            if (cotaEncontrada != null && dataEncontrada != null && dataEncontrada.equals(targetDate)) {
                saveQuote(fundo, targetDate, cotaEncontrada);
                result.addSuccess(fundo.getNome(), cotaEncontrada, targetDate);
                logger.info("Saved quote for fund {}: {} on {}", fundo.getNome(), cotaEncontrada, targetDate);
            } else {
                String error = String.format("Quote for fund %s on date %s not available on ANBIMA website", 
                                           fundo.getNome(), targetDate);
                logger.warn(error);
                result.addFailure(fundo.getNome(), targetDate, error);
            }
            
        } catch (Exception e) {
            logger.error("Error scraping fund {}: {}", fundo.getNome(), e.getMessage(), e);
            result.addFailure(fundo.getNome(), targetDate, "Erro ao buscar dados: " + e.getMessage());
        }
    }
    
    private LocalDate parseDate(String dateText) {
        try {
            // Format: dd/MM/yyyy
            return LocalDate.parse(dateText, DATE_FORMATTER);
        } catch (Exception e) {
            logger.warn("Could not parse date: {}", dateText);
            return null;
        }
    }
    
    private void saveQuote(FundoAtivo fundo, LocalDate data, BigDecimal valor) {
        HistoricoCotas historico = new HistoricoCotas();
        historico.setId(new HistoricoCotasId(fundo.getId(), data));
        historico.setFundo(fundo);
        historico.setValorCota(valor);
        historico.setFonte("ANBIMA");
        historico.setObtencao("Web Scraper");
        
        historicoCotasRepository.save(historico);
    }
}

