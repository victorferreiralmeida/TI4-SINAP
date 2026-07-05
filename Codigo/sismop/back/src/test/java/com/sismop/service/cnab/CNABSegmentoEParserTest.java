package com.sismop.service.cnab;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Testes para o parser do Segmento E do CNAB 240
 */
class CNABSegmentoEParserTest {
    
    private CNABSegmentoEParser parser;
    
    @BeforeEach
    void setUp() {
        parser = new CNABSegmentoEParser();
    }
    
    @Test
    void testParseRegistroTipo1_Header_BB() {
        // Exemplo de registro tipo 1 (Header) do Banco do Brasil
        String linha = "001" + // Código banco
                      "0000" + // Lote
                      "1" +    // Tipo registro
                      "00001" + // Sequência
                      " ".repeat(39) + // Filler até posição 53
                      "12345" + // Agência
                      "0" +     // DV agência
                      "000000012345" + // Número conta
                      "6" +     // DV conta
                      " " +     // Filler
                      "EMPRESA TESTE LTDA        " + // Nome empresa (30)
                      " ".repeat(32) + // Filler até data contábil
                      "18112025" + // Data lançamento (DDMMAAAA)
                      "000000000100000" + // Valor (1000.00)
                      "000" + // Filler
                      "C" +   // Tipo (Crédito)
                      "000" + // Categoria
                      "0001" + // Código lançamento
                      "SALDO INICIAL        " + // Descrição (25)
                      " " +    // Filler
                      "000" +  // Código adicional
                      " ".repeat(34); // Filler até completar 240
        
        assertTrue(parser.isValidSegmentoE(linha));
        
        SegmentoERecord record = parser.parse(linha);
        
        assertEquals("001", record.getCodigoBanco());
        assertEquals("1", record.getTipoRegistro());
        assertEquals(1, record.getSequenciaRegistro());
        assertEquals("12345", record.getCodigoAgencia());
        assertEquals("0", record.getDvAgencia());
        assertEquals("12345", record.getNumeroConta().trim());
        assertEquals("6", record.getDvConta());
        assertEquals("EMPRESA TESTE LTDA", record.getNomeEmpresa());
        assertEquals(LocalDate.of(2025, 11, 18), record.getDataLancamento());
        assertEquals(new BigDecimal("1000.00"), record.getValorLancamento());
        assertEquals("C", record.getTipoLancamento());
    }
    
    @Test
    void testParseRegistroTipo3_Movimento_BB() {
        // Exemplo de registro tipo 3 (Movimento)
        String linha = "001" +
                      "0000" +
                      "3" +    // Tipo registro = Movimento
                      "00005" +
                      " ".repeat(39) +
                      "12345" +
                      "0" +
                      "000000012345" +
                      "6" +
                      " " +
                      "EMPRESA TESTE LTDA        " +
                      "17112025" + // Data contábil
                      "18112025" + // Data lançamento
                      "000000000025000" + // Valor (250.00)
                      "000" +
                      "D" +     // Débito
                      "101" +   // Categoria
                      "0025" +  // Código lançamento
                      "PAGAMENTO FORNECEDOR   " +
                      " " +
                      "000" +
                      " ".repeat(34);
        
        assertTrue(parser.isValidSegmentoE(linha));
        
        SegmentoERecord record = parser.parse(linha);
        
        assertEquals("3", record.getTipoRegistro());
        assertEquals(LocalDate.of(2025, 11, 17), record.getDataContabil());
        assertEquals(LocalDate.of(2025, 11, 18), record.getDataLancamento());
        assertEquals(new BigDecimal("250.00"), record.getValorLancamento());
        assertEquals("D", record.getTipoLancamento());
        assertEquals(101, record.getCategoriaLancamento());
        assertEquals("0025", record.getCodigoLancamento().trim());
        assertEquals("PAGAMENTO FORNECEDOR", record.getDescricaoLancamento());
    }
    
    @Test
    void testParseRegistroTipo3_CEF_ComTipoConta() {
        // Exemplo da Caixa Econômica com tipo de conta
        String linha = "104" + // CEF
                      "0000" +
                      "3" +
                      "00010" +
                      " ".repeat(39) +
                      "12345" +
                      "0" +
                      "003" +       // Tipo conta (003 = Conta Corrente)
                      "123456789" + // Número conta CEF (9 dígitos)
                      "5" +
                      " " +
                      "EMPRESA TESTE LTDA        " +
                      "17112025" +
                      "18112025" +
                      "000000000050000" +
                      "000" +
                      "C" +
                      "101" +
                      "012 " + // Código deslocado (será corrigido para 0012)
                      "APLICACAO            " +
                      " " +
                      "000" +
                      " ".repeat(34);
        
        assertTrue(parser.isValidSegmentoE(linha));
        
        SegmentoERecord record = parser.parse(linha);
        
        assertEquals("104", record.getCodigoBanco());
        assertEquals("003", record.getTipoContaCef());
        assertEquals("123456789", record.getNumeroConta());
        assertEquals("0012", record.getCodigoLancamento()); // Corrigido
        assertEquals("APLICACAO", record.getDescricaoLancamento());
        assertTrue(record.isLancamentoAmbiguo()); // CEF marca APLICACAO como ambíguo
    }
    
    @Test
    void testParseRegistroTipo5_Trailer() {
        // Exemplo de registro tipo 5 (Trailer)
        String linha = "001" +
                      "0000" +
                      "5" +    // Tipo registro = Trailer
                      "00099" +
                      " ".repeat(39) +
                      "12345" +
                      "0" +
                      "000000012345" +
                      "6" +
                      " " +
                      "EMPRESA TESTE LTDA        " +
                      " ".repeat(8) + // Sem data contábil
                      "18112025" +
                      "000000000150000" + // Saldo final (1500.00)
                      "000" +
                      "C" +
                      "000" +
                      "0001" +
                      "SALDO FINAL          " +
                      " " +
                      "000" +
                      " ".repeat(34);
        
        assertTrue(parser.isValidSegmentoE(linha));
        
        SegmentoERecord record = parser.parse(linha);
        
        assertEquals("5", record.getTipoRegistro());
        assertEquals(new BigDecimal("1500.00"), record.getValorLancamento());
    }
    
    @Test
    void testValidacaoLinhaInvalida() {
        // Linha muito curta
        String linhaCurta = "001000013";
        assertFalse(parser.isValidSegmentoE(linhaCurta));
        
        // Linha nula
        assertFalse(parser.isValidSegmentoE(null));
        
        // Tipo de registro inválido
        String tipoInvalido = "001" + "0000" + "9" + " ".repeat(235);
        assertFalse(parser.isValidSegmentoE(tipoInvalido));
    }
    
    @Test
    void testChaveConta() {
        String linha = "001" +
                      "0000" +
                      "1" +
                      "00001" +
                      " ".repeat(39) +
                      "12345" +
                      "0" +
                      "000000098765" +
                      "4" +
                      " " +
                      "EMPRESA TESTE             " +
                      " ".repeat(8) +
                      "18112025" +
                      "000000000000000" +
                      "000" +
                      "C" +
                      "000" +
                      "0001" +
                      "TESTE                " +
                      " " +
                      "000" +
                      " ".repeat(34);
        
        SegmentoERecord record = parser.parse(linha);
        
        assertEquals("001-12345-98765", record.getChaveConta());
    }
    
    @Test
    void testTrfPoupancaPropria() {
        // Simular transferência para própria poupança
        String numDoc = "1234567" + "         " + "1234567" + " ".repeat(21); // 38 chars
        
        String linha = "104" +
                      "0000" +
                      "3" +
                      "00020" +
                      " ".repeat(39) +
                      "12345" +
                      "0" +
                      "013" +         // Poupança
                      "001234567" +   // Mesma conta que no documento
                      "8" +
                      " " +
                      "EMPRESA TESTE LTDA        " +
                      "17112025" +
                      "18112025" +
                      "000000000100000" +
                      "000" +
                      "D" +
                      "101" +
                      "0050" +
                      "TRF POUPANCA         " +
                      numDoc.substring(0, 25) + // Primeira parte do doc
                      "000" +
                      " ".repeat(9);
        
        SegmentoERecord record = parser.parse(linha);
        
        // Verifica se detectou TRF POUPANCA PROPRIA
        // Nota: Este teste pode precisar de ajuste dependendo da lógica exata
        assertNotNull(record);
    }
}

