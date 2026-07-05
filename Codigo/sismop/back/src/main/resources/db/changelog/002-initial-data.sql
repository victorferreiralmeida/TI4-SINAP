--liquibase formatted sql

--changeset sismop:002-initial-data

-- Insert initial admin user (password: admin123)
INSERT INTO usuarios (id, nome, email, senha_hash, tipo, status, created_at, updated_at) 
VALUES (
    uuid_generate_v4(),
    'Administrador Sistema',
    'admin@sinap.com',
    '$2a$10$8.UnVuG9HHgffUDAlk8qfOuVGkqRdvuyy7wOFJjJKmXvANsKEEckO',
    'BACKOFFICE',
    'ATIVO',
    NOW(),
    NOW()
);

-- Insert sample banks
INSERT INTO bancos (id, ispb, compe, nome, cnpj, created_at, updated_at) VALUES
(uuid_generate_v4(), '00000000', '001', 'Banco do Brasil S.A.', '00000000000191', NOW(), NOW()),
(uuid_generate_v4(), '60701190', '341', 'Itaú Unibanco S.A.', '60701190000104', NOW(), NOW()),
(uuid_generate_v4(), '60746948', '237', 'Banco Bradesco S.A.', '60746948000112', NOW(), NOW()),
(uuid_generate_v4(), '33042151', '033', 'Banco Santander (Brasil) S.A.', '90400888000142', NOW(), NOW()),
(uuid_generate_v4(), '03285599', '104', 'Caixa Econômica Federal', '00360305000104', NOW(), NOW());

-- Insert sample agencies for Banco do Brasil
INSERT INTO agencias_bancarias (id, id_banco, numero, dv, endereco, created_at, updated_at)
SELECT 
    uuid_generate_v4(),
    b.id,
    '0001',
    '0',
    'Praça dos Três Poderes, Brasília - DF',
    NOW(),
    NOW()
FROM bancos b WHERE b.compe = '001';

INSERT INTO agencias_bancarias (id, id_banco, numero, dv, endereco, created_at, updated_at)
SELECT 
    uuid_generate_v4(),
    b.id,
    '1234',
    '5',
    'Av. Paulista, 1000, São Paulo - SP',
    NOW(),
    NOW()
FROM bancos b WHERE b.compe = '001';

-- Insert sample client
INSERT INTO clientes (id, razao_social, cnpj, inscricao_estadual, endereco, created_at, updated_at)
VALUES (
    uuid_generate_v4(),
    'Fundação Universitária Exemplo',
    '12345678000195',
    '123456789',
    'Rua das Universidades, 100, Belo Horizonte - MG',
    NOW(),
    NOW()
);

-- Insert sample fund
INSERT INTO fundos_ativos (id, cnpj_fundo, nome, administrador, classe, created_at, updated_at)
VALUES (
    uuid_generate_v4(),
    '11222333000144',
    'Fundo de Investimento Exemplo',
    'Administradora Exemplo LTDA',
    'Renda Fixa',
    NOW(),
    NOW()
);

--rollback DELETE FROM fundos_ativos; DELETE FROM clientes; DELETE FROM agencias_bancarias; DELETE FROM bancos; DELETE FROM usuarios WHERE email = 'admin@sinap.com';
