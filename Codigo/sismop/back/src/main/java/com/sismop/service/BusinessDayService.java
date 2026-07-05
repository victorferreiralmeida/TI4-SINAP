package com.sismop.service;

import com.sismop.domain.entity.DiaUtil;
import com.sismop.repository.DiaUtilRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.Optional;

/**
 * Service to handle business day calculations.
 * Uses the dias_uteis table if available, otherwise uses simple weekend logic.
 */
@Service
public class BusinessDayService {
    
    private static final Logger logger = LoggerFactory.getLogger(BusinessDayService.class);
    
    @Autowired
    private DiaUtilRepository diaUtilRepository;
    
    /**
     * Gets the previous business day for a given date.
     * First tries to find in the dias_uteis table, then falls back to simple weekend logic.
     * 
     * @param date the reference date
     * @return the previous business day
     */
    public LocalDate getPreviousBusinessDay(LocalDate date) {
        // Try to find in database first
        Optional<DiaUtil> diaUtil = diaUtilRepository.findByDiaCorrente(date);
        if (diaUtil.isPresent() && diaUtil.get().getDiaUtilAnterior() != null) {
            logger.debug("Found previous business day in database: {} -> {}", 
                        date, diaUtil.get().getDiaUtilAnterior());
            return diaUtil.get().getDiaUtilAnterior();
        }
        
        // Fallback to simple weekend logic
        logger.debug("dias_uteis table not populated, using weekend-only logic");
        LocalDate previousDay = date.minusDays(1);
        
        // Skip weekends
        while (previousDay.getDayOfWeek() == DayOfWeek.SATURDAY || 
               previousDay.getDayOfWeek() == DayOfWeek.SUNDAY) {
            previousDay = previousDay.minusDays(1);
        }
        
        logger.debug("Calculated previous business day using weekend logic: {} -> {}", date, previousDay);
        return previousDay;
    }
    
    /**
     * Gets the next business day for a given date.
     * First tries to find in the dias_uteis table, then falls back to simple weekend logic.
     * 
     * @param date the reference date
     * @return the next business day
     */
    public LocalDate getNextBusinessDay(LocalDate date) {
        // Try to find in database first
        Optional<DiaUtil> diaUtil = diaUtilRepository.findByDiaCorrente(date);
        if (diaUtil.isPresent() && diaUtil.get().getDiaUtilProximo() != null) {
            return diaUtil.get().getDiaUtilProximo();
        }
        
        // Fallback to simple weekend logic
        LocalDate nextDay = date.plusDays(1);
        
        // Skip weekends
        while (nextDay.getDayOfWeek() == DayOfWeek.SATURDAY || 
               nextDay.getDayOfWeek() == DayOfWeek.SUNDAY) {
            nextDay = nextDay.plusDays(1);
        }
        
        return nextDay;
    }
    
    /**
     * Checks if a given date is a business day.
     * Uses the dias_uteis table if available, otherwise uses simple weekend logic.
     * 
     * @param date the date to check
     * @return true if it's a business day, false otherwise
     */
    public boolean isBusinessDay(LocalDate date) {
        Optional<DiaUtil> diaUtil = diaUtilRepository.findByDiaCorrente(date);
        if (diaUtil.isPresent()) {
            return !diaUtil.get().getIsFeriado() && 
                   date.getDayOfWeek() != DayOfWeek.SATURDAY && 
                   date.getDayOfWeek() != DayOfWeek.SUNDAY;
        }
        
        // Fallback: only check weekends
        return date.getDayOfWeek() != DayOfWeek.SATURDAY && 
               date.getDayOfWeek() != DayOfWeek.SUNDAY;
    }
    
    /**
     * Gets the last business day before today.
     * This is the most common use case for web scrapers.
     * 
     * @return the last business day
     */
    public LocalDate getLastBusinessDay() {
        return getPreviousBusinessDay(LocalDate.now());
    }
}


