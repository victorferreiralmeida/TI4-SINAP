# Referências do Projeto SISMOP

Este diretório reúne **links oficiais/primários** usados como base conceitual e técnica do projeto, com a **função** de cada referência no contexto do SISMOP (apoio a requisitos RF/RNF, decisões de arquitetura e operação).

> **Legenda:** RF = requisito funcional; RNF = requisito não funcional (numeração conforme *Especificacao_Requisitos_SISMOP*).

---

## Padrões bancários (CNAB)

**FEBRABAN — Layout CNAB 240 (página oficial)**  
Link: https://portal.febraban.org.br/pagina/3053/33/pt-br/layout-240  
**Função no projeto:** Padrão oficial para **ingestão de arquivos bancários** e **validação de header/trailer/segmentos**. Base para parser e críticas de consistência.  
Suporta: **RF-04** (CNAB240/250), **RF-06** (validação de dados), **RF-07** (idempotência), **RNF-06** (conformidade).

**FEBRABAN — Layout Padrão CNAB240 V10.9 (PDF)**  
Link: https://cmsarquivos.febraban.org.br/Arquivos/documentos/PDF/Layout%20padrao%20CNAB240%20V%2010%2009%20-%2014_10_21.pdf  
**Função no projeto:** Detalhamento de **posições fixas**, tipos e totalizadores (trailer) para implementação do parser e das **regras de schema/tipos/faixas/datas**.  
Suporta: **RF-04**, **RF-06**, **RF-09** (relatório de cargas), **RNF-04** (observabilidade), **RNF-06**.

**Bradesco — Conciliação bancária 240 posições (PDF de exemplo)**  
Link: https://banco.bradesco/assets/pessoajuridica/pdf/solucoes-integradas/outros/layout-de-arquivo/conciliacao_bancaria_240_posicoes_v_5_en.pdf  
**Função no projeto:** Exemplo complementar de layout 240 posições para **conciliação** e mapeamento de campos; útil para testes cruzados do parser.  
Suporta: **RF-04** (conciliação), **RF-06** (validação), **RNF-07** (robustez).

---

## Fundos e cotas (ANBIMA)

**ANBIMA — Envio de dados de fundos (página institucional)**  
Link: https://www.anbima.com.br/pt_br/informar/ferramenta/fundos-de-investimento/envio-de-dados.htm  
**Função no projeto:** Referência institucional para **cotas e informações de fundos** (cadência D0/D+1), alinhando coleta e prazos do **PL diário**.  
Suporta: **RF-01/02/03** (cotas), **RF-06** (completude/validação), **RNF-06** (conformidade).

**ANBIMA — Manual de envio de dados (ex.: FIPs, PDF)**  
Link: https://www.anbima.com.br/data/files/C6/84/28/2E/2BC678102AD16578EA2BA2A8/Manual%20de%20envio%20de%20dados%20de%20FIP_v2.pdf  
**Função no projeto:** Exemplos de **estruturas de arquivos e periodicidade**; apoio para definir **regras de validação** e **SLA** de coleta de cotas.  
Suporta: **RF-01/02/03**, **RNF-03** (disponibilidade/SLA), **RNF-06**.

**ANBIMA — Q&A sobre mudanças no envio/consulta**  
Link: https://www.anbima.com.br/pt_br/noticias/consulte-nosso-q-a-sobre-as-mudancas-no-envio-e-consulta-de-dados-sobre-fundos-da-nossa-base.htm  
**Função no projeto:** Acompanhar **alterações de processo/layout** que impactam coleta e compatibilidade de dados ao longo do tempo.  
Suporta: **RNF-07** (robustez), **RNF-09** (manutenibilidade).

---

## LGPD / Conformidade

**Lei 13.709/2018 (LGPD) — texto oficial (Planalto)**  
Link: https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm  
**Função no projeto:** Base legal para **proteção de dados pessoais**: princípios, bases legais, segurança, retenção e direitos do titular.  
Suporta: **RNF-01** (segurança), **RNF-05** (auditoria), **RNF-06** (conformidade).

**LGPD — texto compilado (Planalto)**  
Link: https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/L13709compilado.htm  
**Função no projeto:** Versão compilada para **consulta rápida** durante revisões de requisitos e desenho de perfis de acesso (RBAC).  
Suporta: **RNF-01**, **RNF-05**, **RNF-06**.

---

## Confiabilidade (SRE / SLI–SLO–SLA)

**SRE Book — Service Level Objectives**  
Link: https://sre.google/sre-book/service-level-objectives/  
**Função no projeto:** Definição de **SLI/SLO/SLA** para PL diário, ingestão e alertas; embasa métricas de confiabilidade e janelas de operação.  
Suporta: **RNF-02** (desempenho), **RNF-03** (disponibilidade), **RNF-04** (observabilidade).

**SRE Workbook — Implementing SLOs**  
Link: https://sre.google/workbook/implementing-slos/  
**Função no projeto:** Guia prático para **instrumentar e medir** objetivos de nível de serviço e **acionar alertas** efetivos.  
Suporta: **RNF-03**, **RNF-04**.

---

---

## Documentos Locais de Referência

Além dos links externos acima, este diretório também contém documentos de referência locais:

- [Referencial Teórico SISMOP](./Referencial_Teorico%20_SISMOP.pdf) - Base teórica e conceitual do projeto
- [SISMOP Plano](./SISMOP%20Plano.pptx) - Apresentação do plano do projeto
- [SISMOP](./SISMOP.docx) - Documento geral do projeto
- [SISMOP TELAS 2](./SISMOP%20TELAS%202.docx) - Especificação de telas e interfaces

---

## Como manter esta pasta

- Adicionar **somente fontes oficiais/primárias** ou literatura de referência amplamente reconhecida.  
- Atualizar os links sempre que houver **nova versão de layout** (FEBRABAN/ANBIMA).  
- Quando um link justificar um requisito, **referenciar o RF/RNF** correspondente.  
- Em mudanças relevantes, registrar no commit: `docs: atualizar Referencias (motivo)`.
