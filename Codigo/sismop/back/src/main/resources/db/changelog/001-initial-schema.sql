--liquibase formatted sql

--changeset sismop:001-initial-schema

-- Create extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create enum types
CREATE TYPE tipo_usuario AS ENUM ('CLIENTE', 'BACKOFFICE');
CREATE TYPE status_usuario AS ENUM ('ATIVO', 'INATIVO');
CREATE TYPE natureza AS ENUM ('C', 'D', 'A', 'R');
CREATE TYPE origem_mov AS ENUM ('CNAB', 'MANUAL');
CREATE TYPE status_convite AS ENUM ('PENDENTE', 'ACEITO', 'CANCELADO', 'EXPIRADO');

-- Usuarios table
CREATE TABLE usuarios (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    senha_hash TEXT NOT NULL,
    telefone VARCHAR(20),
    tipo tipo_usuario NOT NULL,
    status status_usuario NOT NULL DEFAULT 'ATIVO',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Clientes table
CREATE TABLE clientes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    razao_social VARCHAR(200) NOT NULL,
    cnpj VARCHAR(14) UNIQUE NOT NULL,
    inscricao_estadual VARCHAR(20),
    endereco TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Cliente-Usuario mapping table
CREATE TABLE cliente_usuarios (
    id_cliente UUID NOT NULL REFERENCES clientes(id) ON DELETE CASCADE,
    id_usuario UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    data_vinculo DATE NOT NULL,
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    PRIMARY KEY (id_cliente, id_usuario)
);

-- Convites table
CREATE TABLE convites (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    id_cliente UUID NOT NULL REFERENCES clientes(id) ON DELETE CASCADE,
    email_destino VARCHAR(150) NOT NULL,
    id_externo VARCHAR(100) NOT NULL,
    data_expiracao TIMESTAMP WITH TIME ZONE NOT NULL,
    status status_convite NOT NULL DEFAULT 'PENDENTE',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Projetos table
CREATE TABLE projetos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    id_cliente UUID NOT NULL REFERENCES clientes(id) ON DELETE CASCADE,
    nome VARCHAR(200) NOT NULL,
    objetivo TEXT,
    situacao VARCHAR(50),
    data_inicio DATE,
    data_fim DATE,
    id_coordenador UUID,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Bancos table
CREATE TABLE bancos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ispb VARCHAR(8) UNIQUE NOT NULL,
    compe VARCHAR(3) UNIQUE NOT NULL,
    nome VARCHAR(100) NOT NULL,
    cnpj VARCHAR(14),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Agencias bancarias table
CREATE TABLE agencias_bancarias (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    id_banco UUID NOT NULL REFERENCES bancos(id) ON DELETE CASCADE,
    numero VARCHAR(6) NOT NULL,
    dv VARCHAR(1),
    endereco TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Contas bancarias table
CREATE TABLE contas_bancarias (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    id_banco UUID NOT NULL REFERENCES bancos(id) ON DELETE CASCADE,
    id_agencia UUID NOT NULL REFERENCES agencias_bancarias(id) ON DELETE CASCADE,
    id_cliente UUID NOT NULL REFERENCES clientes(id) ON DELETE CASCADE,
    numero VARCHAR(20) NOT NULL,
    dv VARCHAR(1),
    tipo VARCHAR(20),
    moeda VARCHAR(3) DEFAULT 'BRL',
    ativa BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Conta-Projeto mapping table
CREATE TABLE conta_projetos (
    id_conta UUID NOT NULL REFERENCES contas_bancarias(id) ON DELETE CASCADE,
    id_projeto UUID NOT NULL REFERENCES projetos(id) ON DELETE CASCADE,
    data_vinculo DATE NOT NULL,
    observacao TEXT,
    PRIMARY KEY (id_conta, id_projeto)
);

-- Arquivos recebidos table
CREATE TABLE arquivos_recebidos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    banco_origem VARCHAR(10) NOT NULL,
    formato VARCHAR(10) NOT NULL,
    data_referencia DATE NOT NULL,
    hash VARCHAR(64) NOT NULL,
    caminho VARCHAR(500) NOT NULL,
    versao VARCHAR(10),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Movimentos bancarios table
CREATE TABLE movimentos_bancarios (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    id_conta UUID NOT NULL REFERENCES contas_bancarias(id) ON DELETE CASCADE,
    id_arquivo UUID REFERENCES arquivos_recebidos(id) ON DELETE SET NULL,
    data_hora TIMESTAMP WITH TIME ZONE NOT NULL,
    valor DECIMAL(15,2) NOT NULL,
    natureza natureza NOT NULL,
    historico_txt TEXT,
    nosso_numero VARCHAR(20),
    nsu VARCHAR(20),
    origem origem_mov NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Movimentos diarios sinteticos table
CREATE TABLE movimentos_diarios_sinteticos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    id_conta UUID NOT NULL REFERENCES contas_bancarias(id) ON DELETE CASCADE,
    data DATE NOT NULL,
    credito_total DECIMAL(15,2) DEFAULT 0,
    debito_total DECIMAL(15,2) DEFAULT 0,
    aplicacao_total DECIMAL(15,2) DEFAULT 0,
    resgate_total DECIMAL(15,2) DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    UNIQUE(id_conta, data)
);

-- Fundos ativos table
CREATE TABLE fundos_ativos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cnpj_fundo VARCHAR(14) UNIQUE NOT NULL,
    nome VARCHAR(200) NOT NULL,
    administrador VARCHAR(100),
    classe VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Historicos cotas table
CREATE TABLE historicos_cotas (
    id_fundo UUID NOT NULL REFERENCES fundos_ativos(id) ON DELETE CASCADE,
    data DATE NOT NULL,
    valor_cota DECIMAL(10,6) NOT NULL,
    fonte VARCHAR(50),
    obtencao VARCHAR(50),
    PRIMARY KEY (id_fundo, data)
);

-- Conta-Fundo mapping table
CREATE TABLE conta_fundos (
    id_conta UUID NOT NULL REFERENCES contas_bancarias(id) ON DELETE CASCADE,
    id_fundo UUID NOT NULL REFERENCES fundos_ativos(id) ON DELETE CASCADE,
    data_inicio DATE,
    data_fim DATE,
    situacao VARCHAR(20),
    PRIMARY KEY (id_conta, id_fundo)
);

-- Historicos conta ativo table
CREATE TABLE historicos_conta_ativo (
    id_conta UUID NOT NULL REFERENCES contas_bancarias(id) ON DELETE CASCADE,
    id_fundo UUID NOT NULL REFERENCES fundos_ativos(id) ON DELETE CASCADE,
    data DATE NOT NULL,
    id_movimento_sintetico UUID REFERENCES movimentos_diarios_sinteticos(id) ON DELETE SET NULL,
    qtd_cotas DECIMAL(15,6),
    valor_aplicado DECIMAL(15,2),
    variacao DECIMAL(8,4),
    tipo_mov VARCHAR(10),
    observacao TEXT,
    PRIMARY KEY (id_conta, id_fundo, data)
);

-- Historicos conta poupanca table
CREATE TABLE historicos_conta_poupanca (
    id_conta UUID NOT NULL REFERENCES contas_bancarias(id) ON DELETE CASCADE,
    data DATE NOT NULL,
    saldo DECIMAL(15,2),
    rendimento_dia DECIMAL(15,2),
    aniversario DATE,
    taxa DECIMAL(8,6),
    PRIMARY KEY (id_conta, data)
);

-- Saldos bancarios publicados table
CREATE TABLE saldos_bancarios_publicados (
    id_conta UUID NOT NULL REFERENCES contas_bancarias(id) ON DELETE CASCADE,
    data DATE NOT NULL,
    saldo_inicial DECIMAL(15,2),
    saldo_final DECIMAL(15,2),
    status_publicacao VARCHAR(20),
    PRIMARY KEY (id_conta, data)
);

-- Create indexes for better performance
CREATE INDEX idx_usuarios_email ON usuarios(email);
CREATE INDEX idx_usuarios_tipo_status ON usuarios(tipo, status);
CREATE INDEX idx_clientes_cnpj ON clientes(cnpj);
CREATE INDEX idx_contas_bancarias_cliente ON contas_bancarias(id_cliente);
CREATE INDEX idx_contas_bancarias_banco ON contas_bancarias(id_banco);
CREATE INDEX idx_movimentos_bancarios_conta ON movimentos_bancarios(id_conta);
CREATE INDEX idx_movimentos_bancarios_data_hora ON movimentos_bancarios(data_hora);
CREATE INDEX idx_movimentos_sinteticos_conta_data ON movimentos_diarios_sinteticos(id_conta, data);
CREATE INDEX idx_projetos_cliente ON projetos(id_cliente);

--rollback DROP TABLE IF EXISTS saldos_bancarios_publicados, historicos_conta_poupanca, historicos_conta_ativo, conta_fundos, historicos_cotas, fundos_ativos, movimentos_diarios_sinteticos, movimentos_bancarios, arquivos_recebidos, conta_projetos, contas_bancarias, agencias_bancarias, bancos, projetos, convites, cliente_usuarios, clientes, usuarios CASCADE;
