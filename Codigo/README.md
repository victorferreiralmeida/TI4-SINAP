# Código - SINAP

## Código-Fonte do Projeto

Esta pasta contém **SOMENTE** o código-fonte da aplicação SINAP, conforme orientações do curso de TIS 4.

### Estrutura do Código

```
Codigo/
└── sismop/
    ├── back/                    # Backend (Spring Boot + Java)
    │   ├── src/
    │   │   ├── main/
    │   │   │   ├── java/        # Código-fonte Java
    │   │   │   └── resources/   # Configurações e recursos
    │   │   └── test/            # Testes automatizados
    │   ├── pom.xml              # Dependências Maven
    │   └── README.md            # Documentação do backend
    │
    ├── front/                   # Frontend (Next.js + React + TypeScript)
    │   ├── app/                 # Páginas e rotas (Next.js 13+)
    │   ├── components/          # Componentes React reutilizáveis
    │   ├── contexts/            # Context API do React
    │   ├── hooks/               # Custom React Hooks
    │   ├── lib/                 # Bibliotecas e utilitários
    │   ├── types/               # Definições TypeScript
    │   ├── package.json         # Dependências NPM
    │   └── README.md            # Documentação do frontend
    │
    ├── nginx.conf               # Configuração do Nginx para produção
    ├── sismop-backend.service   # Serviço systemd para backend
    └── sismop-frontend.service  # Serviço systemd para frontend
```

### Tecnologias Utilizadas

#### Backend
- **Java 17** - Linguagem de programação
- **Spring Boot 3.x** - Framework principal
- **Spring Security** - Autenticação e autorização
- **Spring Data JPA** - Persistência de dados
- **PostgreSQL** - Banco de dados (produção)
- **H2 Database** - Banco de dados (desenvolvimento)
- **Liquibase** - Versionamento de schema
- **JWT** - Tokens de autenticação
- **Swagger/OpenAPI** - Documentação da API
- **Maven** - Gerenciamento de dependências

#### Frontend
- **Next.js 14+** - Framework React
- **React 18+** - Biblioteca UI
- **TypeScript** - Tipagem estática
- **Tailwind CSS** - Estilização
- **Axios** - Cliente HTTP
- **React Hook Form** - Gerenciamento de formulários
- **Context API** - Gerenciamento de estado

### Arquitetura

O sistema segue uma arquitetura em camadas:

#### Backend (MVC + Service Layer)
```
Controller → Service → Repository → Database
```

- **Controller:** Recebe requisições HTTP e retorna respostas
- **Service:** Contém lógica de negócio
- **Repository:** Acesso aos dados (JPA)
- **Model/Entity:** Representação das entidades do banco

#### Frontend (Component-Based)
```
Pages → Components → Contexts → API Calls
```

- **Pages:** Rotas da aplicação (Next.js App Router)
- **Components:** Componentes React reutilizáveis
- **Contexts:** Estado global da aplicação
- **API Calls:** Comunicação com backend (lib/api.ts)

### Principais Funcionalidades

1. **Autenticação e Autorização**
   - Login/Logout
   - Controle de acesso baseado em roles (RBAC)
   - Gestão de tokens JWT

2. **Gestão de Usuários e Clientes**
   - CRUD de usuários
   - CRUD de clientes
   - Convites e definição de senha

3. **Operações Bancárias**
   - Gestão de bancos
   - Upload de arquivos .RET
   - Processamento de arquivos bancários

4. **Fundos de Investimento**
   - Gestão de fundos
   - Carga de cotas
   - Histórico de cotas

5. **Dashboard e Relatórios**
   - Visão consolidada
   - Consultas financeiras
   - Replicação de dados

### Como Executar

Consulte o [README principal do projeto](../README.md) para instruções detalhadas de instalação e execução.

**Resumo rápido:**

**Backend:**
```bash
cd Codigo/sismop/back
mvn spring-boot:run -Dspring-boot.run.profiles=dev
```

**Frontend:**
```bash
cd Codigo/sismop/front
npm install
npm run dev
```

### Padrões de Código

- **Backend:** Seguimos convenções Java e Spring Boot
- **Frontend:** Seguimos convenções React/Next.js e ESLint
- **Commits:** Mensagens em português, descritivas
- **Branches:** GitFlow (main, develop, feature/*, hotfix/*)

### Testes

- **Backend:** Testes unitários com JUnit
- **Frontend:** Testes planejados com Jest/React Testing Library

### Configuração para Produção

O projeto inclui arquivos de configuração para deployment em produção:

- `nginx.conf` - Proxy reverso e balanceamento
- `sismop-backend.service` - Serviço systemd para backend
- `sismop-frontend.service` - Serviço systemd para frontend

Consulte a documentação de deployment no README principal.

### Documentação Adicional

- **API Backend:** `http://localhost:8080/swagger-ui.html` (quando em execução)
- **README Backend:** [back/README.md](./sismop/back/README.md)
- **Requisitos:** [../Artefatos/Requisitos/](../Artefatos/Requisitos/)
- **Modelagem:** [../Artefatos/Modelagem/](../Artefatos/Modelagem/)

---

⚠️ **Importante:** Conforme as diretrizes do curso TIS 4, esta pasta deve conter **SOMENTE** o código da aplicação. Documentação, artefatos e outros materiais devem estar em suas respectivas pastas.
