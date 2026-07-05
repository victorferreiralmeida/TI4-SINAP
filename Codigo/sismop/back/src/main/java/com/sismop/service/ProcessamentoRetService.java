package com.sismop.service;

import com.sismop.domain.entity.*;
import com.sismop.domain.enums.Natureza;
import com.sismop.domain.enums.OrigemMov;
import com.sismop.dto.response.ProcessarRetResponse;
import com.sismop.repository.*;
import com.sismop.service.cnab.CNABSegmentoEParser;
import com.sismop.service.cnab.SegmentoERecord;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

/**
 * Serviço responsável pelo processamento de arquivos .ret (CNAB Segmento E)
 * Substitui a procedure SISMOP_CARGA_MOVIMENTO
 */
@Service
public class ProcessamentoRetService {
    
    private static final Logger logger = LoggerFactory.getLogger(ProcessamentoRetService.class);
    
    @Autowired
    private CNABSegmentoEParser cnabParser;
    
    @Autowired
    private ArquivoRecebidoRepository arquivoRecebidoRepository;
    
    @Autowired
    private MovimentoBancarioRepository movimentoBancarioRepository;
    
    @Autowired
    private SaldoBancarioPublicadoRepository saldoBancarioPublicadoRepository;
    
    @Autowired
    private ContaBancariaRepository contaBancariaRepository;
    
    @Autowired
    private ClienteRepository clienteRepository;
    
    @Autowired
    private BancoRepository bancoRepository;
    
    @Autowired
    private AgenciaBancariaRepository agenciaBancariaRepository;
    
    @Autowired
    private LinhaProcessamentoRetRepository linhaProcessamentoRetRepository;
    
    
    /**
     * Processa um arquivo .ret
     */
    @Transactional
    public ProcessarRetResponse processarArquivoRet(MultipartFile file, UUID clienteId, String codigoBanco) {
        ProcessarRetResponse response = new ProcessarRetResponse();
        response.setNomeArquivo(file.getOriginalFilename());
        
        try {
            // Validações iniciais
            if (file.isEmpty()) {
                response.setSucesso(false);
                response.setMensagem("Arquivo vazio");
                response.addErro("O arquivo enviado está vazio");
                return response;
            }
            
            // Verificar se cliente existe
            Cliente cliente = clienteRepository.findById(clienteId)
                .orElseThrow(() -> new IllegalArgumentException("Cliente não encontrado"));
            
            // Verificar se banco existe
            Banco banco = bancoRepository.findByCompe(codigoBanco)
                .orElseThrow(() -> new IllegalArgumentException("Banco com código " + codigoBanco + " não encontrado"));
            
            // Calcular hash do arquivo para evitar duplicação
            String fileHash = calculateFileHash(file.getBytes());
            
            if (arquivoRecebidoRepository.existsByHash(fileHash)) {
                response.setSucesso(false);
                response.setMensagem("Arquivo já foi processado anteriormente");
                response.addErro("Este arquivo já existe no sistema (hash duplicado)");
                return response;
            }
            
            // Ler e processar o arquivo
            List<String> linhas = readFileLines(file);
            response.setTotalLinhasProcessadas(linhas.size());
            
            if (linhas.isEmpty()) {
                response.setSucesso(false);
                response.setMensagem("Arquivo sem conteúdo válido");
                response.addErro("Não foram encontradas linhas válidas no arquivo");
                return response;
            }
            
            // Determinar data de referência do arquivo
            LocalDate dataReferencia = determinarDataReferencia(linhas);
            response.setDataReferencia(dataReferencia);
            
            // Criar registro do arquivo
            ArquivoRecebido arquivo = new ArquivoRecebido();
            arquivo.setBancoOrigem(codigoBanco);
            arquivo.setFormato("CNAB240");
            arquivo.setDataReferencia(dataReferencia);
            arquivo.setHash(fileHash);
            arquivo.setCaminho(file.getOriginalFilename());
            arquivo = arquivoRecebidoRepository.save(arquivo);
            
            response.setArquivoId(arquivo.getId());
            response.setBancoOrigem(codigoBanco);
            
            // Processar registros
            ProcessamentoResult result = processarRegistros(linhas, cliente, banco, arquivo);
            
            response.setTotalMovimentosImportados(result.movimentosImportados);
            response.setTotalSaldosImportados(result.saldosImportados);
            response.setTotalContasProcessadas(result.contasProcessadas);
            response.setAvisos(result.avisos);
            
            if (result.erros.isEmpty()) {
                response.setSucesso(true);
                response.setMensagem(String.format(
                    "Arquivo processado com sucesso: %d movimentos e %d saldos importados para %d contas",
                    result.movimentosImportados, result.saldosImportados, result.contasProcessadas
                ));
            } else {
                response.setSucesso(false);
                response.setMensagem("Arquivo processado com erros");
                response.setErros(result.erros);
            }
            
        } catch (Exception e) {
            logger.error("Erro ao processar arquivo RET: {}", file.getOriginalFilename(), e);
            response.setSucesso(false);
            response.setMensagem("Erro ao processar arquivo: " + e.getMessage());
            response.addErro("Erro técnico: " + e.getMessage());
        }
        
        return response;
    }
    
    /**
     * Processa todos os registros do arquivo
     */
    private ProcessamentoResult processarRegistros(List<String> linhas, Cliente cliente, 
                                                    Banco banco, ArquivoRecebido arquivo) {
        ProcessamentoResult result = new ProcessamentoResult();
        
        // Agrupar registros por conta
        Map<String, List<SegmentoERecord>> registrosPorConta = new HashMap<>();
        
        int numeroLinha = 0;
        for (String linha : linhas) {
            numeroLinha++;
            
            LinhaProcessamentoRet linhaProcessamento = new LinhaProcessamentoRet(arquivo, numeroLinha);
            linhaProcessamento.setConteudoLinha(linha);
            
            if (!cnabParser.isValidSegmentoE(linha)) {
                linhaProcessamento.setSucesso(false);
                linhaProcessamento.setTipoMensagem("AVISO");
                linhaProcessamento.setMensagemErro("Linha não é um registro válido do Segmento E");
                linhaProcessamentoRetRepository.save(linhaProcessamento);
                continue;
            }
            
            try {
                SegmentoERecord record = cnabParser.parse(linha);
                String chaveConta = record.getChaveConta();
                
                // Preencher detalhes da linha
                linhaProcessamento.setTipoRegistro(record.getTipoRegistro());
                linhaProcessamento.setCodigoBanco(record.getCodigoBanco());
                linhaProcessamento.setCodigoAgencia(record.getCodigoAgencia());
                linhaProcessamento.setNumeroConta(record.getNumeroConta());
                linhaProcessamento.setSucesso(true);
                linhaProcessamento.setTipoMensagem("INFO");
                
                registrosPorConta
                    .computeIfAbsent(chaveConta, k -> new ArrayList<>())
                    .add(record);
                
                linhaProcessamentoRetRepository.save(linhaProcessamento);
                    
            } catch (Exception e) {
                logger.error("Erro ao parsear linha {}: {}", numeroLinha, linha, e);
                result.erros.add("Erro ao processar linha " + numeroLinha + ": " + e.getMessage());
                
                linhaProcessamento.setSucesso(false);
                linhaProcessamento.setTipoMensagem("ERRO");
                linhaProcessamento.setMensagemErro(e.getMessage());
                linhaProcessamentoRetRepository.save(linhaProcessamento);
            }
        }
        
        // Processar cada conta
        for (Map.Entry<String, List<SegmentoERecord>> entry : registrosPorConta.entrySet()) {
            try {
                processarConta(entry.getValue(), cliente, banco, arquivo, result);
                result.contasProcessadas++;
            } catch (Exception e) {
                logger.error("Erro ao processar conta {}: {}", entry.getKey(), e.getMessage(), e);
                result.erros.add("Erro ao processar conta " + entry.getKey() + ": " + e.getMessage());
            }
        }
        
        return result;
    }
    
    /**
     * Processa os registros de uma conta específica
     */
    private void processarConta(List<SegmentoERecord> records, Cliente cliente, 
                                Banco banco, ArquivoRecebido arquivo, ProcessamentoResult result) {
        
        if (records.isEmpty()) {
            return;
        }
        
        // Ordenar registros por sequência
        records.sort(Comparator.comparing(r -> r.getSequenciaRegistro() != null ? r.getSequenciaRegistro() : 0));
        
        SegmentoERecord firstRecord = records.get(0);
        
        // Buscar ou criar conta bancária
        ContaBancaria conta = buscarOuCriarConta(firstRecord, cliente, banco);
        
        // Variáveis para controlar saldos
        BigDecimal saldoInicial = BigDecimal.ZERO;
        BigDecimal saldoFinal = BigDecimal.ZERO;
        LocalDate dataSaldoInicial = null;
        LocalDate dataSaldoFinal = null;
        String tipoSaldoInicial = "";
        String tipoSaldoFinal = "";
        
        // Processar cada registro
        for (SegmentoERecord record : records) {
            String tipoRegistro = record.getTipoRegistro();
            
            if ("1".equals(tipoRegistro)) {
                // Header - saldo inicial
                saldoInicial = record.getValorLancamento();
                dataSaldoInicial = record.getDataLancamento();
                tipoSaldoInicial = record.getTipoLancamento();
                
            } else if ("3".equals(tipoRegistro)) {
                // Movimento
                MovimentoBancario movimento = criarMovimento(record, conta, arquivo);
                movimentoBancarioRepository.save(movimento);
                result.movimentosImportados++;
                
            } else if ("5".equals(tipoRegistro)) {
                // Trailer - saldo final
                saldoFinal = record.getValorLancamento();
                dataSaldoFinal = record.getDataLancamento();
                tipoSaldoFinal = record.getTipoLancamento();
            }
        }
        
        // Salvar saldo bancário publicado
        if (dataSaldoFinal != null) {
            SaldoBancarioPublicado saldo = new SaldoBancarioPublicado(conta, dataSaldoFinal);
            saldo.setSaldoInicial(saldoInicial);
            saldo.setSaldoFinal(saldoFinal);
            saldo.setStatusPublicacao("PROCESSADO");
            
            saldoBancarioPublicadoRepository.save(saldo);
            result.saldosImportados++;
        }
        
        // Adicionar aviso se saldos não forem zero
        if (saldoInicial.compareTo(BigDecimal.ZERO) != 0 || saldoFinal.compareTo(BigDecimal.ZERO) != 0) {
            result.avisos.add(String.format(
                "Conta %s - Saldo inicial: %s, Saldo final: %s",
                conta.getNumero(), saldoInicial, saldoFinal
            ));
        }
    }
    
    /**
     * Busca ou cria uma conta bancária
     */
    private ContaBancaria buscarOuCriarConta(SegmentoERecord record, Cliente cliente, Banco banco) {
        String numeroAgencia = record.getCodigoAgencia();
        String numeroConta = record.getNumeroConta();
        
        // Buscar conta existente
        Optional<ContaBancaria> contaOpt = contaBancariaRepository
            .findByBancoCompeAndAgenciaNumeroAndNumero(banco.getCompe(), numeroAgencia, numeroConta);
        
        if (contaOpt.isPresent()) {
            return contaOpt.get();
        }
        
        // Buscar ou criar agência
        AgenciaBancaria agencia = agenciaBancariaRepository
            .findByBancoIdAndNumero(banco.getId(), numeroAgencia)
            .orElseGet(() -> {
                AgenciaBancaria novaAgencia = new AgenciaBancaria(banco, numeroAgencia);
                novaAgencia.setDv(record.getDvAgencia());
                return agenciaBancariaRepository.save(novaAgencia);
            });
        
        // Criar nova conta
        ContaBancaria novaConta = new ContaBancaria(banco, agencia, cliente, numeroConta);
        novaConta.setDv(record.getDvConta());
        
        if (record.getTipoContaCef() != null) {
            if ("003".equals(record.getTipoContaCef())) {
                novaConta.setTipo("CONTA_CORRENTE");
            } else if ("013".equals(record.getTipoContaCef())) {
                novaConta.setTipo("POUPANCA");
            }
        }
        
        return contaBancariaRepository.save(novaConta);
    }
    
    /**
     * Cria um movimento bancário a partir de um registro
     */
    private MovimentoBancario criarMovimento(SegmentoERecord record, ContaBancaria conta, 
                                             ArquivoRecebido arquivo) {
        MovimentoBancario movimento = new MovimentoBancario();
        movimento.setConta(conta);
        movimento.setArquivo(arquivo);
        
        // Data e hora (usar data de lançamento como referência)
        LocalDateTime dataHora = record.getDataLancamento().atStartOfDay();
        movimento.setDataHora(dataHora);
        
        movimento.setValor(record.getValorLancamento());
        
        // Natureza (C, D, A, R)
        String tipoLancamento = record.getTipoLancamento();
        if ("C".equals(tipoLancamento)) {
            movimento.setNatureza(Natureza.C);
        } else if ("D".equals(tipoLancamento)) {
            movimento.setNatureza(Natureza.D);
        } else {
            // Verificar pela descrição se é aplicação ou resgate
            String desc = record.getDescricaoLancamento();
            if (desc != null && desc.contains("APLICACAO")) {
                movimento.setNatureza(Natureza.A);
            } else if (desc != null && (desc.contains("RESGATE") || desc.contains("RESG"))) {
                movimento.setNatureza(Natureza.R);
            } else {
                movimento.setNatureza(Natureza.C); // Default
            }
        }
        
        movimento.setOrigem(OrigemMov.CNAB);
        
        // Histórico
        StringBuilder historico = new StringBuilder();
        historico.append(record.getDescricaoLancamento());
        if (record.getCodigoLancamento() != null) {
            historico.append(" (Cód: ").append(record.getCodigoLancamento()).append(")");
        }
        if (record.getDescricaoLancamentoExtra() != null) {
            historico.append(" - ").append(record.getDescricaoLancamentoExtra());
        }
        movimento.setHistoricoTxt(historico.toString());
        
        movimento.setNossoNumero(record.getNumeroDocumento());
        
        // NSU - usar sequência do registro
        if (record.getSequenciaRegistro() != null) {
            movimento.setNsu(String.valueOf(record.getSequenciaRegistro()));
        }
        
        return movimento;
    }
    
    /**
     * Lê as linhas do arquivo
     */
    private List<String> readFileLines(MultipartFile file) throws Exception {
        List<String> linhas = new ArrayList<>();
        
        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {
            String linha;
            while ((linha = reader.readLine()) != null) {
                if (!linha.trim().isEmpty()) {
                    linhas.add(linha);
                }
            }
        }
        
        return linhas;
    }
    
    /**
     * Determina a data de referência do arquivo
     */
    private LocalDate determinarDataReferencia(List<String> linhas) {
        for (String linha : linhas) {
            if (cnabParser.isValidSegmentoE(linha)) {
                try {
                    SegmentoERecord record = cnabParser.parse(linha);
                    if (record.getDataLancamento() != null) {
                        return record.getDataLancamento();
                    }
                } catch (Exception e) {
                    logger.debug("Erro ao determinar data de referência: {}", e.getMessage());
                }
            }
        }
        
        // Se não encontrar, usar data atual
        return LocalDate.now();
    }
    
    /**
     * Calcula o hash SHA-256 do arquivo
     */
    private String calculateFileHash(byte[] fileBytes) throws Exception {
        MessageDigest digest = MessageDigest.getInstance("SHA-256");
        byte[] hash = digest.digest(fileBytes);
        
        StringBuilder hexString = new StringBuilder();
        for (byte b : hash) {
            String hex = Integer.toHexString(0xff & b);
            if (hex.length() == 1) {
                hexString.append('0');
            }
            hexString.append(hex);
        }
        
        return hexString.toString();
    }
    
    /**
     * Classe interna para armazenar resultado do processamento
     */
    private static class ProcessamentoResult {
        int movimentosImportados = 0;
        int saldosImportados = 0;
        int contasProcessadas = 0;
        List<String> erros = new ArrayList<>();
        List<String> avisos = new ArrayList<>();
    }
}

