package com.sismop.config;

import com.sismop.domain.entity.Banco;
import com.sismop.domain.entity.Cliente;
import com.sismop.domain.entity.ClienteUsuario;
import com.sismop.domain.entity.Usuario;
import com.sismop.domain.enums.StatusUsuario;
import com.sismop.domain.enums.TipoUsuario;
import com.sismop.repository.BancoRepository;
import com.sismop.repository.ClienteRepository;
import com.sismop.repository.ClienteUsuarioRepository;
import com.sismop.repository.UsuarioRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Inicializador de dados para ambiente de desenvolvimento.
 * Cria usuários e bancos padrão apenas em ambiente dev.
 */
@Component
@Profile("dev")
public class DevDataInitializer implements CommandLineRunner {
    
    private static final Logger logger = LoggerFactory.getLogger(DevDataInitializer.class);
    
    @Autowired
    private UsuarioRepository usuarioRepository;
    
    @Autowired
    private BancoRepository bancoRepository;
    
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    @Autowired
    private ClienteRepository clienteRepository;
    
    @Autowired
    private ClienteUsuarioRepository clienteUsuarioRepository;
    
    @Override
    public void run(String... args) throws Exception {
        createDefaultBanks();
        createDefaultUsers();
        vincularUsuariosClientes();
    }
    
    private void createDefaultUsers() {
        // Usuário administrador padrão
        createUserIfNotExists(
            "admin@sinap.com",
            "Administrador Sistema",
            "admin123",
            TipoUsuario.BACKOFFICE,
            "55-11-99999-0001"
        );
        
        // Usuário desenvolvedor
        createUserIfNotExists(
            "dev@sinap.com",
            "Desenvolvedor SINAP",
            "dev123",
            TipoUsuario.BACKOFFICE,
            "55-11-99999-0002"
        );
        
        // Usuário cliente teste
        createUserIfNotExists(
            "cliente@teste.com",
            "Cliente Teste",
            "cliente123",
            TipoUsuario.CLIENTE,
            "55-11-99999-0003"
        );
        
        logger.info("Inicialização de usuários concluída");
    }
    
    private void vincularUsuariosClientes() {
        logger.info("Iniciando vinculação de usuários CLIENTE a clientes...");
        
        // Buscar todos os usuários CLIENTE
        var usuariosClientes = usuarioRepository.findAll().stream()
                .filter(u -> u.getTipo() == TipoUsuario.CLIENTE)
                .toList();
        
        if (usuariosClientes.isEmpty()) {
            logger.info("Nenhum usuário CLIENTE encontrado para vincular");
            return;
        }
        
        // Buscar ou criar um cliente padrão
        Cliente clientePadrao = clienteRepository.findAll().stream()
                .findFirst()
                .orElseGet(() -> {
                    // Criar cliente padrão se não existir
                    Cliente novoCliente = new Cliente("Cliente Teste", "12345678000100");
                    clienteRepository.save(novoCliente);
                    logger.info("Cliente padrão criado: {}", novoCliente.getRazaoSocial());
                    return novoCliente;
                });
        
        // Vincular cada usuário CLIENTE ao cliente padrão se não estiver vinculado
        for (Usuario usuario : usuariosClientes) {
            var vinculoExistente = clienteUsuarioRepository.findByUsuarioId(usuario.getId())
                    .stream()
                    .findFirst();
            
            if (vinculoExistente.isEmpty()) {
                ClienteUsuario novoVinculo = new ClienteUsuario(
                    clientePadrao,
                    usuario,
                    java.time.LocalDate.now()
                );
                clienteUsuarioRepository.save(novoVinculo);
                logger.info("Usuário {} vinculado ao cliente {}", usuario.getEmail(), clientePadrao.getRazaoSocial());
            } else {
                logger.debug("Usuário {} já está vinculado a um cliente", usuario.getEmail());
            }
        }
        
        logger.info("Vinculação de usuários CLIENTE concluída");
    }
    
    private void createDefaultBanks() {
        logger.info("Iniciando criação de bancos padrão...");
        
        // Banco do Brasil
        createBankIfNotExists("00000000", "001", "Banco do Brasil S.A.", "00000000000191");
        
        // Caixa Econômica Federal
        createBankIfNotExists("00360305", "104", "Caixa Econômica Federal", "00360305000104");
        
        // Bradesco
        createBankIfNotExists("60746948", "237", "Banco Bradesco S.A.", "60746948000112");
        
        // Itaú Unibanco
        createBankIfNotExists("60701190", "341", "Itaú Unibanco S.A.", "60701190000104");
        
        // Santander
        createBankIfNotExists("90400888", "033", "Banco Santander Brasil S.A.", "90400888000142");
        
        // Banco Inter
        createBankIfNotExists("00416968", "077", "Banco Inter S.A.", "00416968000139");
        
        // Nubank
        createBankIfNotExists("18236120", "260", "Nu Pagamentos S.A. (Nubank)", "18236120000158");
        
        // C6 Bank
        createBankIfNotExists("31872495", "336", "Banco C6 S.A.", "31872495000172");
        
        logger.info("Inicialização de bancos concluída");
    }
    
    private void createUserIfNotExists(String email, String nome, String senha, TipoUsuario tipo, String telefone) {
        if (!usuarioRepository.existsByEmail(email)) {
            Usuario usuario = new Usuario();
            usuario.setEmail(email);
            usuario.setNome(nome);
            usuario.setSenhaHash(passwordEncoder.encode(senha));
            usuario.setTipo(tipo);
            usuario.setStatus(StatusUsuario.ATIVO);
            usuario.setTelefone(telefone);
            
            usuarioRepository.save(usuario);
            
            logger.info("Usuário criado: {} ({}) - Tipo: {}", nome, email, tipo);
            logger.info("Senha padrão: {}", senha);
        } else {
            logger.debug("Usuário já existe: {}", email);
        }
    }
    
    private void createBankIfNotExists(String ispb, String compe, String nome, String cnpj) {
        if (!bancoRepository.existsByCompe(compe)) {
            Banco banco = new Banco();
            banco.setIspb(ispb);
            banco.setCompe(compe);
            banco.setNome(nome);
            banco.setCnpj(cnpj);
            
            bancoRepository.save(banco);
            
            logger.info("Banco criado: {} - COMPE: {} - ISPB: {}", nome, compe, ispb);
        } else {
            logger.debug("Banco já existe - COMPE: {}", compe);
        }
    }
}
