#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Gerador de arquivo .ret válido no formato CNAB 240 - Segmento E
Cada linha deve ter exatamente 240 caracteres
"""

def pad_right(text, length):
    """Preenche com espaços à direita"""
    return (text or '')[:length].ljust(length)

def pad_left(text, length, char='0'):
    """Preenche com zeros (ou outro char) à esquerda"""
    return (text or '')[:length].rjust(length, char)

def create_header_bb(banco, agencia, dv_ag, conta, dv_conta, nome_empresa, data, valor):
    """Cria linha tipo 1 (Header) - Banco do Brasil"""
    linha = ""
    linha += pad_left(banco, 3)              # 1-3: Código banco
    linha += "0000"                          # 4-7: Lote
    linha += "1"                             # 8: Tipo registro
    linha += "00001"                         # 9-13: Sequência
    linha += " " * 39                        # 14-52: Filler
    linha += pad_left(agencia, 5)            # 53-57: Agência
    linha += dv_ag                           # 58: DV agência
    linha += pad_left(conta, 12)             # 59-70: Conta
    linha += dv_conta                        # 71: DV conta
    linha += " "                             # 72: Espaço
    linha += pad_right(nome_empresa, 30)     # 73-102: Nome empresa
    linha += " " * 40                        # 103-142: Filler até data
    linha += data                            # 143-150: Data lançamento
    linha += pad_left(valor, 18)             # 151-168: Valor
    linha += "C"                             # 169: Tipo
    linha += "000"                           # 170-172: Categoria
    linha += " " * 68                        # 173-240: Filler
    return linha[:240].ljust(240)

def create_movimento_bb(banco, seq, agencia, dv_ag, conta, dv_conta, nome_empresa, 
                        data_cont, data_lanc, valor, tipo, cat, cod_lanc, desc, doc):
    """Cria linha tipo 3 (Movimento) - Banco do Brasil"""
    linha = ""
    linha += pad_left(banco, 3)              # 1-3: Código banco
    linha += "0000"                          # 4-7: Lote
    linha += "3"                             # 8: Tipo registro
    linha += pad_left(seq, 5)                # 9-13: Sequência
    linha += " " * 39                        # 14-52: Filler
    linha += pad_left(agencia, 5)            # 53-57: Agência
    linha += dv_ag                           # 58: DV agência
    linha += pad_left(conta, 12)             # 59-70: Conta
    linha += dv_conta                        # 71: DV conta
    linha += " "                             # 72: Espaço
    linha += pad_right(nome_empresa, 30)     # 73-102: Nome empresa
    linha += data_cont                       # 103-110: Data contábil (ajustado)
    linha += " " * 24                        # 111-134: Filler
    linha += data_cont                       # 135-142: Data contábil novamente
    linha += data_lanc                       # 143-150: Data lançamento
    linha += pad_left(valor, 18)             # 151-168: Valor
    linha += tipo                            # 169: Tipo (C/D)
    linha += pad_left(cat, 3)                # 170-172: Categoria
    linha += pad_right(cod_lanc, 4)          # 173-176: Código lançamento
    linha += pad_right(desc, 25)             # 177-201: Descrição
    linha += " "                             # 202: Espaço
    linha += "000"                           # 203-205: Código adicional
    linha += pad_right(doc, 35)              # 206-240: Documento
    return linha[:240].ljust(240)

def create_trailer_bb(banco, seq, agencia, dv_ag, conta, dv_conta, nome_empresa, data, valor):
    """Cria linha tipo 5 (Trailer) - Banco do Brasil"""
    linha = ""
    linha += pad_left(banco, 3)              # 1-3: Código banco
    linha += "0000"                          # 4-7: Lote
    linha += "5"                             # 8: Tipo registro
    linha += pad_left(seq, 5)                # 9-13: Sequência
    linha += " " * 39                        # 14-52: Filler
    linha += pad_left(agencia, 5)            # 53-57: Agência
    linha += dv_ag                           # 58: DV agência
    linha += pad_left(conta, 12)             # 59-70: Conta
    linha += dv_conta                        # 71: DV conta
    linha += " "                             # 72: Espaço
    linha += pad_right(nome_empresa, 30)     # 73-102: Nome empresa
    linha += " " * 40                        # 103-142: Filler
    linha += data                            # 143-150: Data
    linha += pad_left(valor, 18)             # 151-168: Valor
    linha += "C"                             # 169: Tipo
    linha += "000"                           # 170-172: Categoria
    linha += " " * 68                        # 173-240: Filler
    return linha[:240].ljust(240)

def create_header_cef(banco, agencia, dv_ag, tipo_conta, conta, dv_conta, nome_empresa, data, valor):
    """Cria linha tipo 1 (Header) - CEF"""
    linha = ""
    linha += pad_left(banco, 3)              # 1-3: Código banco
    linha += "0000"                          # 4-7: Lote
    linha += "1"                             # 8: Tipo registro
    linha += "00001"                         # 9-13: Sequência
    linha += " " * 39                        # 14-52: Filler
    linha += pad_left(agencia, 5)            # 53-57: Agência
    linha += dv_ag                           # 58: DV agência
    linha += tipo_conta                      # 59-61: Tipo conta CEF
    linha += pad_left(conta, 9)              # 62-70: Conta CEF
    linha += dv_conta                        # 71: DV conta
    linha += " "                             # 72: Espaço
    linha += pad_right(nome_empresa, 30)     # 73-102: Nome empresa
    linha += " " * 40                        # 103-142: Filler
    linha += data                            # 143-150: Data
    linha += pad_left(valor, 18)             # 151-168: Valor
    linha += "C"                             # 169: Tipo
    linha += "000"                           # 170-172: Categoria
    linha += " " * 68                        # 173-240: Filler
    return linha[:240].ljust(240)

def create_movimento_cef(banco, seq, agencia, dv_ag, tipo_conta, conta, dv_conta, 
                         nome_empresa, data_cont, data_lanc, valor, tipo, cat, cod_lanc, desc, doc):
    """Cria linha tipo 3 (Movimento) - CEF"""
    linha = ""
    linha += pad_left(banco, 3)              # 1-3: Código banco
    linha += "0000"                          # 4-7: Lote
    linha += "3"                             # 8: Tipo registro
    linha += pad_left(seq, 5)                # 9-13: Sequência
    linha += " " * 39                        # 14-52: Filler
    linha += pad_left(agencia, 5)            # 53-57: Agência
    linha += dv_ag                           # 58: DV agência
    linha += tipo_conta                      # 59-61: Tipo conta CEF
    linha += pad_left(conta, 9)              # 62-70: Conta CEF
    linha += dv_conta                        # 71: DV conta
    linha += " "                             # 72: Espaço
    linha += pad_right(nome_empresa, 30)     # 73-102: Nome empresa
    linha += data_cont                       # 103-110: Data contábil
    linha += " " * 24                        # 111-134: Filler
    linha += data_cont                       # 135-142: Data contábil novamente
    linha += data_lanc                       # 143-150: Data lançamento
    linha += pad_left(valor, 18)             # 151-168: Valor
    linha += tipo                            # 169: Tipo (C/D)
    linha += pad_left(cat, 3)                # 170-172: Categoria
    linha += pad_right(cod_lanc, 4)          # 173-176: Código lançamento
    linha += pad_right(desc, 25)             # 177-201: Descrição
    linha += " "                             # 202: Espaço
    linha += "000"                           # 203-205: Código adicional
    linha += pad_right(doc, 35)              # 206-240: Documento
    return linha[:240].ljust(240)

def create_trailer_cef(banco, seq, agencia, dv_ag, tipo_conta, conta, dv_conta, nome_empresa, data, valor):
    """Cria linha tipo 5 (Trailer) - CEF"""
    linha = ""
    linha += pad_left(banco, 3)              # 1-3: Código banco
    linha += "0000"                          # 4-7: Lote
    linha += "5"                             # 8: Tipo registro
    linha += pad_left(seq, 5)                # 9-13: Sequência
    linha += " " * 39                        # 14-52: Filler
    linha += pad_left(agencia, 5)            # 53-57: Agência
    linha += dv_ag                           # 58: DV agência
    linha += tipo_conta                      # 59-61: Tipo conta CEF
    linha += pad_left(conta, 9)              # 62-70: Conta CEF
    linha += dv_conta                        # 71: DV conta
    linha += " "                             # 72: Espaço
    linha += pad_right(nome_empresa, 30)     # 73-102: Nome empresa
    linha += " " * 40                        # 103-142: Filler
    linha += data                            # 143-150: Data
    linha += pad_left(valor, 18)             # 151-168: Valor
    linha += "C"                             # 169: Tipo
    linha += "000"                           # 170-172: Categoria
    linha += " " * 68                        # 173-240: Filler
    return linha[:240].ljust(240)

# Gerar arquivo
linhas = []

# Banco do Brasil - Conta 1
linhas.append(create_header_bb("001", "12345", "0", "12345", "6", "EMPRESA TESTE LTDA", "18112025", "0"))
linhas.append(create_movimento_bb("001", "5", "12345", "0", "12345", "6", "EMPRESA TESTE LTDA", 
                                  "17112025", "18112025", "50000", "D", "101", "0025", "PAGAMENTO FORNECEDOR", "DOC123456"))
linhas.append(create_movimento_bb("001", "10", "12345", "0", "12345", "6", "EMPRESA TESTE LTDA", 
                                  "17112025", "18112025", "25000", "C", "101", "0012", "DEPOSITO EM DINHEIRO", "DEP987654"))
linhas.append(create_movimento_bb("001", "15", "12345", "0", "12345", "6", "EMPRESA TESTE LTDA", 
                                  "17112025", "18112025", "100000", "D", "101", "0050", "TED TRANSFERENCIA", "TED456789"))
linhas.append(create_movimento_bb("001", "20", "12345", "0", "12345", "6", "EMPRESA TESTE LTDA", 
                                  "17112025", "18112025", "15000", "C", "101", "0015", "CREDITO SALARIO", "SAL202311180001"))
linhas.append(create_trailer_bb("001", "99", "12345", "0", "12345", "6", "EMPRESA TESTE LTDA", "18112025", "100000"))

# Banco do Brasil - Conta 2
linhas.append(create_header_bb("001", "23450", "0", "9876540", "2", "EMPRESA DEMO SA", "18112025", "0"))
linhas.append(create_movimento_bb("001", "5", "23450", "0", "9876540", "2", "EMPRESA DEMO SA", 
                                  "17112025", "18112025", "8000", "D", "101", "0030", "PAGAMENTO BOLETO", "BOL20231118001"))
linhas.append(create_movimento_bb("001", "10", "23450", "0", "9876540", "2", "EMPRESA DEMO SA", 
                                  "17112025", "18112025", "20000", "C", "101", "0012", "DEPOSITO CHEQUE", "CHQ789456123"))
linhas.append(create_trailer_bb("001", "99", "23450", "0", "9876540", "2", "EMPRESA DEMO SA", "18112025", "12000"))

# CEF - Conta Corrente
linhas.append(create_header_cef("104", "54321", "0", "003", "11111110", "3", "CLIENTE TESTE LTDA", "18112025", "0"))
linhas.append(create_movimento_cef("104", "5", "54321", "0", "003", "11111110", "3", "CLIENTE TESTE LTDA", 
                                   "17112025", "18112025", "35000", "D", "101", "012 ", "APLICACAO", "APL20231118001"))
linhas.append(create_movimento_cef("104", "10", "54321", "0", "003", "11111110", "3", "CLIENTE TESTE LTDA", 
                                   "17112025", "18112025", "45000", "C", "101", "025 ", "RESGATE", "RES20231118002"))
linhas.append(create_movimento_cef("104", "15", "54321", "0", "003", "11111110", "3", "CLIENTE TESTE LTDA", 
                                   "17112025", "18112025", "7500", "D", "101", "030 ", "TRF POUPANCA", "TRF20231118003"))
linhas.append(create_trailer_cef("104", "99", "54321", "0", "003", "11111110", "3", "CLIENTE TESTE LTDA", "18112025", "2500"))

# CEF - Poupança
linhas.append(create_header_cef("104", "67890", "0", "013", "22222220", "4", "EMPRESA XYZ EIRELI", "18112025", "500000"))
linhas.append(create_movimento_cef("104", "5", "67890", "0", "013", "22222220", "4", "EMPRESA XYZ EIRELI", 
                                   "17112025", "18112025", "12500", "D", "101", "050 ", "PAGAMENTO FORNECEDOR", "PAG20231118001"))
linhas.append(create_movimento_cef("104", "10", "67890", "0", "013", "22222220", "4", "EMPRESA XYZ EIRELI", 
                                   "17112025", "18112025", "28000", "C", "101", "012 ", "DEPOSITO", "DEP20231118002"))
linhas.append(create_movimento_cef("104", "15", "67890", "0", "013", "22222220", "4", "EMPRESA XYZ EIRELI", 
                                   "17112025", "18112025", "9500", "D", "101", "012 ", "RESG AUTOM", "RSG20231118003"))
linhas.append(create_trailer_cef("104", "99", "67890", "0", "013", "22222220", "4", "EMPRESA XYZ EIRELI", "18112025", "56000"))

# Escrever arquivo
with open('arquivo_valido.ret', 'w', encoding='utf-8') as f:
    for linha in linhas:
        if len(linha) != 240:
            print(f"ERRO: Linha com {len(linha)} caracteres: {linha[:50]}...")
        else:
            f.write(linha + '\n')

print(f"Arquivo gerado com {len(linhas)} linhas")
print("Cada linha tem exatamente 240 caracteres")
print("\nVerificação:")
for i, linha in enumerate(linhas[:3], 1):
    print(f"Linha {i}: {len(linha)} caracteres")

