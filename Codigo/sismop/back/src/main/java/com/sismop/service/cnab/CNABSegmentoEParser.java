package com.sismop.service.cnab;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;

/**
 * Parser para o Segmento E do CNAB 240 (FEBRABAN)
 * Responsável por extrair dados de movimentação bancária dos arquivos .ret
 */
@Component
public class CNABSegmentoEParser {
    
    private static final Logger logger = LoggerFactory.getLogger(CNABSegmentoEParser.class);
    
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("ddMMyyyy");
    
    // Códigos de banco
    private static final String BANCO_BB = "001";
    private static final String BANCO_CEF = "104";
    
    // Tipos de registro
    private static final String TIPO_HEADER = "1";
    private static final String TIPO_MOVIMENTO = "3";
    private static final String TIPO_TRAILER = "5";
    
    
    /**
     * Valida se a linha é um registro do Segmento E válido
     */
    public boolean isValidSegmentoE(String linha) {
        if (linha == null || linha.length() < 240) {
            return false;
        }
        
        // Verifica se é um tipo de registro válido (1, 3 ou 5)
        try {
            String tipoRegistro = extractField(linha, 8, 1);
            return TIPO_HEADER.equals(tipoRegistro) || 
                   TIPO_MOVIMENTO.equals(tipoRegistro) || 
                   TIPO_TRAILER.equals(tipoRegistro);
        } catch (Exception e) {
            logger.error("Erro ao validar linha do Segmento E", e);
            return false;
        }
    }
    
    /**
     * Parseia uma linha do arquivo .ret no formato Segmento E
     */
    public SegmentoERecord parse(String linha) {
        if (linha == null || linha.length() < 240) {
            throw new IllegalArgumentException("Linha inválida: deve ter pelo menos 240 caracteres");
        }
        
        SegmentoERecord record = new SegmentoERecord();
        
        try {
            // Posições básicas
            record.setCodigoBanco(extractField(linha, 1, 3));
            record.setTipoRegistro(extractField(linha, 8, 1));
            record.setSequenciaRegistro(parseInteger(extractField(linha, 9, 5)));
            
            // Agência
            record.setCodigoAgencia(extractField(linha, 53, 5));
            record.setDvAgencia(extractField(linha, 58, 1));
            
            // Conta - diferenciação entre CEF e outros bancos
            String codigoBanco = record.getCodigoBanco();
            if (BANCO_CEF.equals(codigoBanco)) {
                // CEF: tipo conta na posição 59-61, número da conta 62-70
                record.setTipoContaCef(extractField(linha, 59, 3));
                record.setNumeroConta(extractField(linha, 62, 9).trim());
            } else {
                // BB e outros: número da conta direto na posição 59-70
                record.setNumeroConta(extractField(linha, 59, 12).trim());
            }
            
            record.setDvConta(extractField(linha, 71, 1));
            record.setNomeEmpresa(extractField(linha, 73, 30).trim());
            
            // Datas
            record.setDataLancamento(parseDate(extractField(linha, 143, 8)));
            
            // Se for tipo 3 (movimento), tem mais campos
            if (TIPO_MOVIMENTO.equals(record.getTipoRegistro())) {
                record.setDataContabil(parseDate(extractField(linha, 135, 8)));
            }
            
            // Valor (posição 151-168, com 2 casas decimais implícitas)
            String valorStr = extractField(linha, 151, 18);
            long valorCentavos = Long.parseLong(valorStr.trim());
            record.setValorLancamento(BigDecimal.valueOf(valorCentavos, 2));
            
            // Tipo de lançamento (C=Crédito, D=Débito)
            record.setTipoLancamento(extractField(linha, 169, 1));
            
            // Código de lançamento (histórico bancário)
            String codLancamento = extractField(linha, 173, 4);
            
            // Tratamento especial para CEF: código pode vir deslocado
            if (BANCO_CEF.equals(codigoBanco) && codLancamento.endsWith(" ")) {
                codLancamento = "0" + codLancamento.trim();
            }
            
            record.setCodigoLancamento(codLancamento.trim());
            
            // Descrição do lançamento
            String descLancamento = extractField(linha, 177, 25).trim();
            record.setDescricaoLancamento(descLancamento);
            
            // Código adicional
            record.setCodigoAdicional(extractField(linha, 206, 3));
            
            // Número do documento
            record.setNumeroDocumento(extractField(linha, 202, 38).trim());
            
            // Se for tipo 3, processar categoria
            if (TIPO_MOVIMENTO.equals(record.getTipoRegistro())) {
                record.setCategoriaLancamento(parseInteger(extractField(linha, 170, 3)));
                
                // Detectar lançamentos ambíguos da CEF
                if (BANCO_CEF.equals(codigoBanco) && 
                    ("RESG AUTOM".equals(descLancamento) || 
                     "RESGATE".equals(descLancamento) || 
                     "APLICACAO".equals(descLancamento))) {
                    record.setLancamentoAmbiguo(true);
                }
                
                // Tratamento especial para TRF POUPANCA própria
                if ("TRF POUPANCA".equals(descLancamento)) {
                    String numDoc = record.getNumeroDocumento();
                    String numConta = record.getNumeroConta();
                    
                    // Verifica se é transferência para a própria conta
                    if (numDoc != null && numDoc.length() >= 16 && numConta != null) {
                        try {
                            String contaDoc1 = numDoc.substring(8, 15).trim();
                            String contaDoc2 = numDoc.substring(0, 7).trim();
                            
                            if (numConta.equals(contaDoc1) || numConta.equals(contaDoc2)) {
                                record.setCodigoLancamentoExtra(record.getCodigoLancamento());
                                record.setDescricaoLancamentoExtra(descLancamento);
                                record.setDescricaoLancamento("TRF POUPANCA PROPRIA");
                            }
                        } catch (Exception e) {
                            logger.debug("Erro ao verificar TRF POUPANCA: {}", e.getMessage());
                        }
                    }
                }
            }
            
        } catch (Exception e) {
            logger.error("Erro ao fazer parse da linha CNAB: {}", linha, e);
            throw new RuntimeException("Erro ao processar linha CNAB: " + e.getMessage(), e);
        }
        
        return record;
    }
    
    /**
     * Extrai um campo da linha baseado em posição inicial (1-indexed) e tamanho
     */
    private String extractField(String linha, int startPos, int length) {
        // Converter de 1-indexed para 0-indexed
        int start = startPos - 1;
        int end = start + length;
        
        if (start < 0 || end > linha.length()) {
            throw new IllegalArgumentException(
                String.format("Posição inválida: start=%d, length=%d, linha.length=%d", 
                              startPos, length, linha.length())
            );
        }
        
        return linha.substring(start, end);
    }
    
    /**
     * Parseia uma string para Integer, retornando null se inválido
     */
    private Integer parseInteger(String value) {
        if (value == null || value.trim().isEmpty()) {
            return null;
        }
        try {
            return Integer.parseInt(value.trim());
        } catch (NumberFormatException e) {
            logger.warn("Erro ao parsear inteiro: {}", value);
            return null;
        }
    }
    
    /**
     * Parseia uma data no formato DDMMAAAA
     */
    private LocalDate parseDate(String dateStr) {
        if (dateStr == null || dateStr.trim().isEmpty()) {
            return null;
        }
        
        try {
            return LocalDate.parse(dateStr.trim(), DATE_FORMATTER);
        } catch (DateTimeParseException e) {
            logger.warn("Erro ao parsear data: {}", dateStr);
            return null;
        }
    }
}

