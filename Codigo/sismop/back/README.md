# SINAP Backend

Sistema de Navegação de Patrimônio - Backend

## Comandos Maven

### Executar em modo de desenvolvimento (H2 em memória)
```bash
mvn spring-boot:run "-Dspring-boot.run.profiles=dev"
```

### Executar em modo normal (PostgreSQL)
```bash
mvn spring-boot:run
```

### Alternativa para modo dev (usando variável de ambiente)
```bash
set SPRING_PROFILES_ACTIVE=dev
mvn spring-boot:run
```

### Alternativa para modo dev (usando arquivo de propriedades)
```bash
mvn spring-boot:run -Dspring.config.location=classpath:/application-dev.yml
```

### Compilar e executar JAR
```bash
mvn clean package
java -jar target/sinap-backend-1.0.0.jar
```

## Requisitos
- Java 17
- Maven 3.6+
- PostgreSQL (para modo normal)

## Portas
- Aplicação: http://localhost:8080
- H2 Console (dev): http://localhost:8080/h2-console
- Swagger UI: http://localhost:8080/swagger-ui.html

## Acessando o Banco H2 (Modo Dev)

Quando rodando em modo desenvolvimento, você pode acessar o console do H2:

1. Acesse: http://localhost:8080/h2-console
2. Configure a conexão:
   - **JDBC URL:** `jdbc:h2:mem:sinap_dev`
   - **User Name:** `sa`
   - **Password:** `password`
   - **Driver Class:** `org.h2.Driver`
3. Clique em "Connect"

**Usuários padrão criados automaticamente:**
- **Admin:** admin@sinap.com / admin123
- **Dev:** dev@sinap.com / dev123
- **Cliente:** cliente@teste.com / cliente123
