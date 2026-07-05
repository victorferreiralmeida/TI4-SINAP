import api from './api';
import { CargaCotas } from './cargas-cotas';

// Response types
export interface ScraperResult {
  fundoNome: string;
  valorCota: number | null;
  data: string;
  success: boolean;
  message: string | null;
}

export interface ScraperResultResponse {
  totalProcessed: number;
  totalSuccess: number;
  totalFailed: number;
  totalAlreadyExists: number;
  results: ScraperResult[];
  errors: string[];
}

class ScrapersService {
  // ANBIMA Scrapers
  async runAnbimaScraper(): Promise<CargaCotas> {
    try {
      const response = await api.post('/api/v1/scrapers/anbima/run');
      return response.data;
    } catch (error: any) {
      console.error('Erro ao executar scraper ANBIMA:', error);
      throw error;
    }
  }

  async runAnbimaScraperSync(): Promise<ScraperResultResponse> {
    try {
      const response = await api.post('/api/v1/scrapers/anbima/run-sync');
      return response.data;
    } catch (error: any) {
      console.error('Erro ao executar scraper ANBIMA (sync):', error);
      throw error;
    }
  }

  // CEF Scrapers
  async runCefScraper(): Promise<CargaCotas> {
    try {
      const response = await api.post('/api/v1/scrapers/cef/run');
      return response.data;
    } catch (error: any) {
      console.error('Erro ao executar scraper CEF:', error);
      throw error;
    }
  }

  async runCefScraperSync(): Promise<ScraperResultResponse> {
    try {
      const response = await api.post('/api/v1/scrapers/cef/run-sync');
      return response.data;
    } catch (error: any) {
      console.error('Erro ao executar scraper CEF (sync):', error);
      throw error;
    }
  }
}

export const scrapersService = new ScrapersService();

