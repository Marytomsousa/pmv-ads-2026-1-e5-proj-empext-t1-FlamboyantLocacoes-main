# Segurança e Conformidade (Compliance)



Este documento detalha os requisitos não funcionais de segurança da plataforma Locações Flamboyant, os requisitos de conformidade legal aplicáveis (com destaque para a LGPD) e as normas e padrões de segurança adotados ao longo do processo de desenvolvimento. O objetivo é demonstrar que a segurança foi tratada desde a elicitação de requisitos até a implantação, e não como uma etapa isolada.

Para mais informações, consulte os microfundamentos Engenharia de Requisitos de Software e Fundamentos de Segurança da Informação.

## 1. Requisitos Não Funcionais de Segurança

Os requisitos abaixo foram elicitados a partir de duas fontes principais:

- As **restrições do projeto** já registradas na Especificação (em especial R-09, que proíbe o armazenamento de dados bancários, e R-10, que exige autenticação para a realização de reservas);
- Um **catálogo de referência de mercado**, o OWASP Top 10, utilizado como checklist para garantir que as principais categorias de risco fossem consideradas (controle de acesso, falhas criptográficas, falhas de autenticação e configuração incorreta de segurança).

Como a plataforma coleta e armazena dados pessoais (nome, e-mail, CPF e telefone), os requisitos de segurança foram repriorizados em relação à versão inicial da Especificação, passando a maioria deles para prioridade ALTA. Cada requisito possui um critério de aceitação verificável.

| ID | Requisito não funcional de segurança | Prioridade | Critério de aceitação |
|------|----------------------------------------|----|----------------------------------------------|
| RNFS-01 | As senhas dos usuários devem ser armazenadas com hash adaptativo (bcrypt), nunca em texto puro | ALTA | A base de dados armazena apenas o hash; a senha original não pode ser recuperada a partir do banco |
| RNFS-02 | A autenticação deve ser feita por token de sessão (JWT) com expiração curta | ALTA | O token de acesso expira em 15 minutos e o token de renovação em 7 dias |
| RNFS-03 | Os tokens de sessão não devem ser acessíveis por JavaScript no navegador | ALTA | Tokens entregues em cookies com os atributos HttpOnly, Secure e SameSite |
| RNFS-04 | O acesso aos recursos deve respeitar o perfil do usuário (cliente, locador e administrador) | ALTA | Um usuário sem permissão recebe resposta 403 ao tentar acessar recurso restrito |
| RNFS-05 | Todos os dados de entrada devem ser validados e normalizados antes do processamento | ALTA | CPF, e-mail e senha são validados; entradas inválidas retornam 422 |
| RNFS-06 | A comunicação entre cliente e servidor deve ser cifrada | ALTA | Uso de HTTPS/TLS em produção e cookies com atributo Secure |
| RNFS-07 | A recuperação de senha deve usar token de uso único, com expiração e sem revelar a existência da conta | MÉDIA | Token aleatório com validade de 2 horas, invalidado após o uso; a resposta é igual para e-mails existentes e inexistentes |
| RNFS-08 | Segredos e credenciais não devem ser versionados no código-fonte | ALTA | Chaves e senhas são lidas de variáveis de ambiente; o arquivo `.env` está no `.gitignore` |
| RNFS-09 | A documentação interativa da API não deve ficar exposta em produção | MÉDIA | As rotas `/docs` e `/redoc` ficam desabilitadas quando o ambiente não está em modo de depuração |
| RNFS-10 | As requisições à API devem ser registradas para fins de auditoria | MÉDIA | Cada requisição gera um registro de log com método, rota, status e tempo de resposta |

## 2. Conformidade Legal e Regulatória (Compliance)

Por tratar dados pessoais de pessoas físicas, a plataforma está sujeita a obrigações legais. As normas consideradas aplicáveis ao domínio do projeto são:

- **Lei Geral de Proteção de Dados – LGPD (Lei nº 13.709/2018)**: principal norma aplicável, por haver coleta e tratamento de dados pessoais (incluindo CPF).
- **Marco Civil da Internet (Lei nº 12.965/2014)**: orienta a guarda de registros de acesso à aplicação.
- **OWASP ASVS (Application Security Verification Standard)**: utilizado como padrão técnico de referência para verificação de segurança, embora não seja uma obrigação legal.

A tabela a seguir traduz os princípios da LGPD em requisitos concretos de conformidade e indica a situação de cada um no projeto.

| Princípio / Dispositivo LGPD | Requisito de conformidade | Situação no projeto |
|------------------------------|---------------------------|---------------------|
| Finalidade e minimização (art. 6º) | Coletar apenas os dados estritamente necessários à reserva | Atendido. O cadastro solicita somente nome, e-mail, CPF, telefone e senha |
| Segurança (art. 46) | Adotar medidas técnicas para proteger os dados pessoais | Atendido. Hash de senha, autenticação por token, controle de acesso por perfil e comunicação cifrada |
| Confidencialidade | Não expor dados sensíveis nas respostas da API | Atendido. As respostas de usuário não retornam a senha nem o hash; a restrição R-09 impede o armazenamento de dados bancários |
| Prevenção a abusos | Evitar revelar quais e-mails estão cadastrados | Atendido. O fluxo de recuperação de senha responde de forma idêntica para contas existentes e inexistentes |
| Consentimento (art. 8º) | Registrar o aceite dos termos de uso e da política de privacidade no cadastro | A implementar. Identificado como requisito pendente |
| Direitos do titular (art. 18) | Permitir acesso, correção, exclusão e portabilidade dos dados | Parcialmente atendido. Há edição de dados; exclusão de conta e portabilidade ainda não foram implementadas |
| Rastreabilidade (Marco Civil) | Registrar os acessos à aplicação | Atendido. Há registro de log das requisições à API |

### Lacunas de conformidade identificadas

A equipe optou por registrar de forma explícita os pontos ainda não atendidos, de modo a deixá-los visíveis no backlog do projeto:

- Inclusão de aceite explícito dos termos de uso e da política de privacidade no momento do cadastro;
- Publicação de uma política de privacidade descrevendo finalidade, base legal e tempo de retenção dos dados;
- Implementação do direito à exclusão de conta (direito ao esquecimento) e da exportação dos dados do titular.

## 3. Normas e Padrões de Segurança no Processo de Desenvolvimento

A segurança foi incorporada ao processo de desenvolvimento seguindo a lógica de um ciclo de vida de desenvolvimento seguro (Secure SDLC), orientado pelo OWASP Top 10. A tabela a seguir relaciona cada fase do desenvolvimento à prática de segurança aplicada e ao padrão de referência correspondente.

| Fase do desenvolvimento | Prática de segurança aplicada | Norma / padrão de referência |
|-------------------------|-------------------------------|------------------------------|
| Requisitos | Elicitação de requisitos não funcionais de segurança e de conformidade | OWASP ASVS / LGPD |
| Projeto (design) | Defesa em profundidade; princípio do menor privilégio com controle de acesso por perfil; autenticação sem estado (stateless) | OWASP Top 10 – A01 (Quebra de Controle de Acesso) |
| Codificação | Validação de entrada, armazenamento de senhas com hash e ausência de segredos no código | OWASP Top 10 – A02 (Falhas Criptográficas) e A07 (Falhas de Identificação e Autenticação) |
| Integração contínua (CI) | Verificação automática de estilo (lint), gestão de dependências com arquivo de versões travadas e execução automática dos testes | DevSecOps / A06 (Componentes Desatualizados e Vulneráveis) |
| Testes | Testes automatizados de autenticação e autorização; verificação automatizada do cookie HttpOnly no pipeline | OWASP ASVS |
| Implantação (deploy) | Empacotamento em contêiner, documentação da API desabilitada em produção, cookies com atributo Secure e segredos por variável de ambiente | OWASP Top 10 – A05 (Configuração Incorreta de Segurança) |

A adoção do CI/CD é o principal elemento que caracteriza a segurança como parte do processo: a cada alteração enviada ao repositório, o pipeline executa lint, testes e um teste de fumaça (smoke test) que confirma que os cookies de sessão estão sendo emitidos com o atributo HttpOnly. Dessa forma, verificações de segurança deixam de depender de revisão manual ao final do desenvolvimento.

### Melhorias previstas no processo

- Inclusão de verificação automática de vulnerabilidades em dependências (por exemplo, `pip-audit` ou Dependabot);
- Adoção de análise estática de código (SAST) no pipeline;
- Implementação de limitação de taxa de requisições (rate limiting) nas rotas de autenticação, como proteção adicional contra ataques de força bruta.

## 4. Rastreabilidade entre Requisito, Implementação e Teste

A tabela abaixo demonstra que cada requisito de segurança definido foi efetivamente implementado e, quando aplicável, coberto por teste automatizado. Os módulos citados pertencem ao backend (`backend/app`).

| Requisito | Implementação (módulo) | Teste associado |
|-----------|------------------------|-----------------|
| RNFS-01 (hash de senha) | `core/security.py` | `tests/test_auth.py` |
| RNFS-02 (token com expiração) | `core/security.py` | `tests/test_auth.py` |
| RNFS-03 (cookie HttpOnly) | `core/cookies.py` | `tests/test_auth.py` (verificação do cabeçalho Set-Cookie) |
| RNFS-04 (controle de acesso por perfil) | `api/deps.py` | `tests/test_users.py`, `tests/test_reservas.py` |
| RNFS-05 (validação de entrada) | `schemas/auth.py` | `tests/test_auth.py` (CPF e senha inválidos) |
| RNFS-06 (comunicação cifrada) | `config.py`, `docker-compose.prod.yml` | Verificado em ambiente de implantação |
| RNFS-07 (recuperação de senha) | `services/auth_service.py` | `tests/test_auth.py` |
| RNFS-08 (segredos fora do código) | `config.py`, `.gitignore` | Revisão de configuração |
| RNFS-09 (documentação fora de produção) | `main.py` | Revisão de configuração |
| RNFS-10 (registro de requisições) | `core/middleware.py` | Verificado em execução |

> **Links Úteis**:
> - [OWASP Top 10](https://owasp.org/www-project-top-ten/)
> - [OWASP Application Security Verification Standard (ASVS)](https://owasp.org/www-project-application-security-verification-standard/)
> - [Lei Geral de Proteção de Dados (LGPD) – Lei nº 13.709/2018](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm)
> - [Marco Civil da Internet – Lei nº 12.965/2014](https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2014/lei/l12965.htm)
