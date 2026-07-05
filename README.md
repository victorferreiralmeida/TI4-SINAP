# SINAP

O objetivo principal do projeto SINAP é modernizar e transferir para a nuvem o sistema de controle e monitoração financeira orientado a portfólio, atualmente operado em ambiente local. Esse sistema permite o acompanhamento diário do patrimônio líquido total e individualizado por projeto, bem como dos aportes realizados por cada financiador. A migração busca garantir maior segurança, centralização e eficiência no processamento, mantendo o acesso restrito apenas aos operadores da console e sem acesso direto dos clientes.

Além disso, o projeto visa consolidar informações financeiras provenientes de diferentes bancos e fundos de investimento, permitindo a gestão integrada de múltiplas contas, aplicações e movimentações. Dessa forma, o sistema proporciona às fundações universitárias e outras entidades maior transparência e precisão no acompanhamento de seus projetos acadêmicos e científicos, otimizando a tomada de decisão e o controle do uso dos recursos.

## Alunos integrantes da equipe

* Arthur Henrique Araujo Santos
* Davi Fernandes Ferreira Silva
* Eddie Christian Pereira
* Lucas Jácome Magalhães de Jesus
* Lucas Ribeiro do Nascimento
* Victor Ferreira de Almeida
## Professores responsáveis

* Joyce Christina de Paiva Carvalho
* Michelle Nery Nascimento
* Soraia Lúcia da Silva

## Instruções de utilização

Este documento apresenta as instruções para instalação, configuração e execução do sistema SINAP em ambiente de desenvolvimento e produção.

### Pré-requisitos

Antes de iniciar a instalação, certifique-se de que os seguintes softwares estão instalados em sua máquina:

#### Para o Backend:
- **Java 17** ou superior
- **Maven 3.6+**
- **PostgreSQL 12+** (para modo produção) ou **H2 Database** (para desenvolvimento)

#### Para o Frontend:
- **Node.js 18+** ou superior
- **npm 9+** ou **yarn**

#### Opcionais:
- **Git** (para clonar o repositório)
- **Docker** (para containerização)
- **Nginx** (para deployment em produção)

### Estrutura do Projeto

O projeto está organizado da seguinte forma:

```
├── Codigo/
│   └── sismop/
│       ├── back/          # Backend (Spring Boot)
│       └── front/         # Frontend (Next.js)
├── Artefatos/            # Documentação, modelagem e requisitos
├── Documentacao/         # Documentação do projeto
└── README.md            # Este arquivo
```

### Instalação e Execução

#### 1. Clonar o Repositório

```bash
git clone https://github.com/victorferreiralmeida/TI4-SINAP
cd TI4-SINAP
```

#### 2. Configuração do Backend

##### 2.1. Modo Desenvolvimento (com H2 - banco em memória)

O modo de desenvolvimento utiliza o banco de dados H2 em memória, não requerendo configuração adicional:

1. Navegue até o diretório do backend:
```bash
cd Codigo/sismop/back
```

2. Execute o backend em modo desenvolvimento:
```bash
mvn spring-boot:run -Dspring-boot.run.profiles=dev
```

Ou alternativamente:
```bash
# Windows
set SPRING_PROFILES_ACTIVE=dev
mvn spring-boot:run

# Linux/Mac
export SPRING_PROFILES_ACTIVE=dev
mvn spring-boot:run
```

O backend estará disponível em: `http://localhost:8080`

##### 2.2. Modo Produção (com PostgreSQL)

1. **Instalar e configurar o PostgreSQL:**
   - Instale o PostgreSQL 12 ou superior
   - Crie um banco de dados:
   ```sql
   CREATE DATABASE sinap;
   CREATE USER sinap WITH PASSWORD 'sua_senha';
   GRANT ALL PRIVILEGES ON DATABASE sinap TO sinap;
   ```

2. **Configurar as variáveis de ambiente:**
   - Edite o arquivo `Codigo/sismop/back/src/main/resources/application.yml`
   - Ou configure as seguintes variáveis de ambiente:
     ```bash
     # Windows
     set DB_USERNAME=sinap
     set DB_PASSWORD=sua_senha
     set JWT_SECRET=sua_chave_secreta_jwt_minimo_512_bits
     
     # Linux/Mac
     export DB_USERNAME=sinap
     export DB_PASSWORD=sua_senha
     export JWT_SECRET=sua_chave_secreta_jwt_minimo_512_bits
     ```

3. **Executar o backend:**
   ```bash
   cd Codigo/sismop/back
   mvn clean package
   java -jar target/sinap-backend-1.0.0.jar
   ```

##### 2.3. Acessos e Endpoints do Backend

- **API Principal:** `http://localhost:8080`
- **Swagger/OpenAPI:** `http://localhost:8080/swagger-ui.html`
- **H2 Console (dev):** `http://localhost:8080/h2-console`
  - JDBC URL: `jdbc:h2:mem:sinap_dev`
  - Username: `sa`
  - Password: `password`

#### 3. Configuração do Frontend

1. Navegue até o diretório do frontend:
```bash
cd Codigo/sismop/front
```

2. Instale as dependências:
```bash
npm install
```

3. Configure a URL do backend (opcional):
   - Por padrão, o frontend está configurado para usar `http://localhost:8080`
   - Para alterar, edite o arquivo `next.config.js` ou configure a variável de ambiente:
   ```bash
   # Windows
   set BACKEND_URL=http://localhost:8080
   
   # Linux/Mac
   export BACKEND_URL=http://localhost:8080
   ```

4. Execute o frontend em modo desenvolvimento:
```bash
npm run dev
```

O frontend estará disponível em: `http://localhost:3000`

##### 3.1. Build para Produção

Para gerar uma versão otimizada para produção:

```bash
npm run build
npm start
```

#### 4. Executando o Sistema Completo

Para executar o sistema completo, você precisa ter ambos o backend e o frontend rodando simultaneamente.

**Terminal 1 - Backend:**
```bash
cd Codigo/sismop/back
mvn spring-boot:run -Dspring-boot.run.profiles=dev
```

**Terminal 2 - Frontend:**
```bash
cd Codigo/sismop/front
npm run dev
```

### Acessos Padrão

O sistema vem pré-configurado com usuários de teste no modo desenvolvimento:

| Perfil | E-mail | Senha |
|--------|--------|-------|
| Administrador (BACKOFFICE) | admin@sinap.com | admin123 |
| Backoffice | dev@sinap.com | dev123 |
| Cliente | cliente@teste.com | cliente123 |

**⚠️ Importante:** Estas credenciais são apenas para ambiente de desenvolvimento. Altere-as antes de colocar em produção.

### Verificação da Instalação

Após executar o sistema, você pode verificar se tudo está funcionando corretamente:

1. **Backend:**
   - Acesse: `http://localhost:8080/swagger-ui.html`
   - Deve aparecer a documentação interativa da API
   - Teste o endpoint de login em `/api/auth/signin`

2. **Frontend:**
   - Acesse: `http://localhost:3000`
   - A página inicial do SINAP deve carregar
   - Clique em "Login" e tente fazer login com uma das credenciais acima

### Funcionalidades Principais

Após fazer login, você terá acesso às seguintes funcionalidades:

#### Para usuários BACKOFFICE:
- Gerenciamento de usuários
- Gerenciamento de clientes
- Gerenciamento de bancos e contas
- Upload e processamento de arquivos .RET
- Carga de cotas de fundos de investimento
- Gestão de fundos e histórico de cotas
- Replicação de dados
- Solicitações de acesso

#### Para usuários CLIENTE:
- Dashboard com visão consolidada
- Visualização de projetos
- Consulta de informações financeiras

### Configuração Avançada

#### Variáveis de Ambiente do Backend

As principais variáveis de ambiente que podem ser configuradas:

- `SPRING_PROFILES_ACTIVE`: Perfil ativo (dev, test, prod)
- `DB_USERNAME`: Usuário do banco de dados
- `DB_PASSWORD`: Senha do banco de dados
- `JWT_SECRET`: Chave secreta para assinatura de tokens JWT (mínimo 512 bits)
- `TEMP_DIR`: Diretório temporário para uploads (padrão: /tmp/sinap-uploads)

#### Variáveis de Ambiente do Frontend

- `BACKEND_URL`: URL do backend (padrão: http://localhost:8080)
- `NEXT_PUBLIC_API_URL`: URL pública da API
- `PORT`: Porta do servidor Next.js (padrão: 3000)
- `NODE_ENV`: Ambiente de execução (development, production)

### Deployment em Produção

#### Opção 1: Serviços Systemd (Linux)

O projeto inclui arquivos de serviço para systemd:

1. **Backend:**
   - Copie `Codigo/sismop/sismop-backend.service` para `/etc/systemd/system/`
   - Configure as variáveis de ambiente no arquivo
   - Ative e inicie o serviço:
   ```bash
   sudo systemctl daemon-reload
   sudo systemctl enable sismop-backend
   sudo systemctl start sismop-backend
   ```

2. **Frontend:**
   - Copie `Codigo/sismop/sismop-frontend.service` para `/etc/systemd/system/`
   - Configure as variáveis de ambiente
   - Ative e inicie o serviço:
   ```bash
   sudo systemctl daemon-reload
   sudo systemctl enable sismop-frontend
   sudo systemctl start sismop-frontend
   ```

3. **Nginx:**
   - Copie `Codigo/sismop/nginx.conf` para `/etc/nginx/sites-available/sismop`
   - Configure o domínio ou IP no arquivo
   - Crie o symlink e recarregue:
   ```bash
   sudo ln -s /etc/nginx/sites-available/sismop /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl reload nginx
   ```

#### Opção 2: Docker (Futuro)

Em breve, será disponibilizada configuração Docker para facilitar o deployment.

### Solução de Problemas

#### Backend não inicia

- Verifique se a porta 8080 está disponível
- Confirme se o Java 17 está instalado: `java -version`
- Verifique os logs em caso de erro

#### Frontend não conecta ao Backend

- Confirme que o backend está rodando em `http://localhost:8080`
- Verifique a variável `BACKEND_URL` no frontend
- Verifique o console do navegador para erros de CORS

#### Erro de conexão com banco de dados

- Verifique se o PostgreSQL está rodando
- Confirme as credenciais no `application.yml`
- Verifique se o banco de dados foi criado

### Documentação Adicional

- **Documentação da API:** Acesse `http://localhost:8080/swagger-ui.html` quando o backend estiver rodando
- **Documentação de Requisitos:** Veja `Artefatos/Requisitos/`
- **Modelagem:** Veja `Artefatos/Modelagem/`

### Suporte

Para dúvidas ou problemas, entre em contato com a equipe de desenvolvimento ou consulte a documentação do projeto nos diretórios `Documentacao/` e `Artefatos/`.

### Licença

Este projeto está licenciado sob a licença especificada no arquivo `LICENSE`.
