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
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDate;
import java.util.List;

/**
 * Service to scrape fund quotes from Caixa Econômica Federal website.
 * Based on the Python script "BOT CAIXA ECONÔMICA.py"
 * 
 * This scraper specifically targets CEF funds that might not be available on ANBIMA yet.
 */
@Service
public class CefScraperService {
    
    private static final Logger logger = LoggerFactory.getLogger(CefScraperService.class);
    private static final String CEF_URL = "http://www.fundos.caixa.gov.br/sipii/pages/public/listar-fundos-internet.jsf";
    
    @Autowired
    private FundoAtivoRepository fundoAtivoRepository;
    
    @Autowired
    private HistoricoCotasRepository historicoCotasRepository;
    
    @Autowired
    private BusinessDayService businessDayService;
    
    /**
     * Scrapes quotes from CEF website for all CEF funds.
     * 
     * @return result with statistics and details
     */
    @Transactional
    public ScraperResultResponse scrapeQuotes() {
        ScraperResultResponse result = new ScraperResultResponse();
        LocalDate targetDate = businessDayService.getLastBusinessDay();
        
        logger.info("Starting CEF scraper for date: {}", targetDate);
        
        // Get all CEF funds
        List<FundoAtivo> fundos = fundoAtivoRepository.findAll().stream()
                .filter(f -> Boolean.TRUE.equals(f.getIsCef()))
                .toList();
        
        if (fundos.isEmpty()) {
            logger.warn("No CEF funds found");
            return result;
        }
        
        logger.info("Found {} CEF funds", fundos.size());
        
        // Check which funds already have quotes for target date
        List<FundoAtivo> fundosToProcess = fundos.stream()
                .filter(f -> !historicoCotasRepository.existsByFundoIdAndData(f.getId(), targetDate))
                .toList();
        
        if (fundosToProcess.isEmpty()) {
            logger.info("All CEF funds already have quotes for date {}", targetDate);
            fundos.forEach(f -> result.addAlreadyExists(f.getNome(), targetDate));
            return result;
        }
        
        logger.info("{} CEF funds need to be processed", fundosToProcess.size());
        
        WebDriver driver = null;
        try {
            driver = createWebDriver();
            scrapeCefWebsite(driver, fundosToProcess, targetDate, result);
            
        } catch (Exception e) {
            logger.error("Error during CEF scraping: {}", e.getMessage(), e);
            fundosToProcess.forEach(f -> 
                result.addFailure(f.getNome(), targetDate, "Erro geral: " + e.getMessage())
            );
        } finally {
            if (driver != null) {
                driver.quit();
            }
        }
        
        logger.info("CEF scraper completed. Processed: {}, Success: {}, Failed: {}, Already exists: {}",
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
    
    private void scrapeCefWebsite(WebDriver driver, List<FundoAtivo> fundos, 
                                  LocalDate targetDate, ScraperResultResponse result) {
        try {
            logger.info("Loading CEF website...");
            driver.get(CEF_URL);
            
            WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(15));
            
            // Wait for and click on the link (Python: pagina.locator('xpath=// *[ @ id = "a2"]').click())
            WebElement linkA2 = wait.until(ExpectedConditions.elementToBeClickable(By.id("a2")));
            linkA2.click();
            
            logger.info("Analyzing page content...");
            
            // Wait for and click on tab (Python: pagina.locator('xpath=//*[@id="ui-id-3"]/span').click())
            WebElement tabSpan = wait.until(
                ExpectedConditions.elementToBeClickable(By.xpath("//*[@id='ui-id-3']/span"))
            );
            tabSpan.click();
            
            // Wait a bit for the table to load
            Thread.sleep(2000);
            
            // Log all available fund names on the website for debugging
            logger.info("Scanning CEF website for available funds...");
            
            // Process each row in the table (up to 8 rows as per Python script)
            for (int i = 0; i < 8; i++) {
                try {
                    String nameXPath = String.format(
                        "/html/body/div[1]/div[4]/div[2]/div/div[2]/span/form/div/div[1]/span/div/div[3]/div/table/tbody/tr[%d]/td[1]/a",
                        i + 1
                    );
                    
                    String valueXPath = String.format(
                        "/html/body/div[1]/div[4]/div[2]/div/div[2]/span/form/div/div[1]/span/div/div[3]/div/table/tbody/tr[%d]/td[4]",
                        i + 1
                    );
                    
                    WebElement nameElement = driver.findElement(By.xpath(nameXPath));
                    String fundNameFound = nameElement.getText().trim().toUpperCase();
                    
                    logger.info("Row {}: Found fund on website: '{}'", i + 1, fundNameFound);
                    
                    // Check if this is one of our funds (flexible matching)
                    boolean foundMatch = false;
                    for (FundoAtivo fundo : fundos) {
                        if (matchesCefFund(fundNameFound, fundo.getNome())) {
                            logger.info("✓ Matched fund: '{}' with database fund: '{}'", fundNameFound, fundo.getNome());
                            
                            // Get the quote value
                            WebElement valueElement = driver.findElement(By.xpath(valueXPath));
                            String valueText = valueElement.getText().trim();
                            
                            // Clean up value: convert comma to dot
                            valueText = valueText.replace(",", ".").trim();
                            BigDecimal cotaEncontrada = new BigDecimal(valueText);
                            
                            // Save the quote
                            saveQuote(fundo, targetDate, cotaEncontrada);
                            result.addSuccess(fundo.getNome(), cotaEncontrada, targetDate);
                            logger.info("Saved quote for CEF fund {}: {} on {}", 
                                       fundo.getNome(), cotaEncontrada, targetDate);
                            
                            foundMatch = true;
                            break;
                        }
                    }
                    
                    if (!foundMatch) {
                        logger.debug("No database match for website fund: '{}'", fundNameFound);
                    }
                    
                } catch (Exception e) {
                    logger.debug("Could not process row {}: {}", i + 1, e.getMessage());
                    // Continue to next row
                }
            }
            
            // Mark any funds that weren't found as warned (not failed, as CEF may not have all funds)
            for (FundoAtivo fundo : fundos) {
                boolean foundInResults = result.getResults().stream()
                    .anyMatch(r -> r.getFundoNome().equals(fundo.getNome()));
                
                if (!foundInResults) {
                    logger.info("Fund not on CEF website (expected for most funds): {}", fundo.getNome());
                    result.addAlreadyExists(fundo.getNome(), targetDate); // Mark as "already exists" instead of failure
                }
            }
            
        } catch (Exception e) {
            logger.error("Error scraping CEF website: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to scrape CEF website", e);
        }
    }
    
    private void saveQuote(FundoAtivo fundo, LocalDate data, BigDecimal valor) {
        HistoricoCotas historico = new HistoricoCotas();
        historico.setId(new HistoricoCotasId(fundo.getId(), data));
        historico.setFundo(fundo);
        historico.setValorCota(valor);
        historico.setFonte("CEF");
        historico.setObtencao("Web Scraper");
        
        historicoCotasRepository.save(historico);
    }
    
    /**
     * Flexible matching for CEF fund names.
     * CEF website may have different formatting or abbreviations.
     */
    private boolean matchesCefFund(String websiteName, String dbName) {
        // Normalize both names
        String normalizedWebsite = normalizeForMatching(websiteName);
        String normalizedDb = normalizeForMatching(dbName);
        
        // Direct match
        if (normalizedWebsite.equals(normalizedDb)) {
            return true;
        }
        
        // Contains match (either direction)
        if (normalizedWebsite.contains(normalizedDb) || normalizedDb.contains(normalizedWebsite)) {
            return true;
        }
        
        // Extract key terms and match
        String[] websiteTerms = normalizedWebsite.split("\\s+");
        String[] dbTerms = normalizedDb.split("\\s+");
        
        // Count matching significant terms (excluding common words)
        int matches = 0;
        for (String websiteTerm : websiteTerms) {
            if (websiteTerm.length() > 3 && !isCommonWord(websiteTerm)) {
                for (String dbTerm : dbTerms) {
                    if (dbTerm.equals(websiteTerm)) {
                        matches++;
                        break;
                    }
                }
            }
        }
        
        // If at least 3 significant terms match, consider it a match
        return matches >= 3;
    }
    
    private String normalizeForMatching(String name) {
        return name.toUpperCase()
                .replaceAll("[^A-Z0-9\\s]", " ")  // Remove special chars
                .replaceAll("\\s+", " ")           // Normalize spaces
                .trim();
    }
    
    private boolean isCommonWord(String word) {
        return word.equals("FI") || word.equals("FIC") || word.equals("FIF") || 
               word.equals("RF") || word.equals("DI") || word.equals("LP") || 
               word.equals("CP") || word.equals("REF") || word.equals("FICFI") ||
               word.equals("DE") || word.equals("DA") || word.equals("DO");
    }
}


