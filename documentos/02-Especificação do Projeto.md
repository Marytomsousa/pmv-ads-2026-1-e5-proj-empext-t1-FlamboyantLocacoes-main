# Especificações do Projeto

<span style="color:red">Pré-requisitos: <a href="01-Documentação de Contexto.md"> Documentação de Contexto</a></span>

Definição do problema e ideia de solução a partir da perspectiva do usuário. 


## Usuários
| Tipo de Usuário   | Descrição | Responsabilidades |
|------------------|-----------|------------------|
| **Usuário Locatario (Cliente)** | Pessoa que deseja alugar a chácara | Fazer a locação das chacaras |
| **Usuário Administrador **** | Gerencia o sistema | Gerenciar usuários, configurar o sistema, acessar todos os relatórios. | 


## Arquitetura e Tecnologias

Descreva brevemente a arquitetura definida para o projeto e as tecnologias a serem utilizadas. Sugere-se a criação de um diagrama de componentes da solução.


## Project Model Canvas

![Project Model Canvas](https://github.com/user-attachments/assets/4f12f1a3-b91c-4183-8e3a-85c84054c334)


## Requisitos

As tabelas que se seguem apresentam os requisitos funcionais e não funcionais que detalham o escopo do projeto. Para determinar a prioridade de requisitos, aplicar uma técnica de priorização de requisitos e detalhar como a técnica foi aplicada.

Para mais informações, consulte os microfundamentos Fundamentos de Engenharia de Software e Engenharia de Requisitos de Software. 

### Requisitos Funcionais

|ID    | Descrição do Requisito  | Prioridade |Complexidade |Responsável |
|------|-----------------------------------------|----|----|----|
|RF-001 | Cadastro de usuários com validação de CPF e e-mail únicos. | ALTA | ALTA |Bruno|
|RF-002 | Login e logout de usuários com autenticação JWT e refresh token | ALTA | ALTA |Bruno|
|RF-003 | Recuperação de senha via e-mail com token temporário. | ALTA | MÉDIA |Bruno |
|RF-004 | Gerenciamento de perfil do usuário (nome e telefone). | ALTA | BAIXA | Nasson|
|RF-005 | Visualização de chácaras disponíveis com foto de capa, descrição e preço. Visualização de detalhes completos da chácara (características, preços e disponibilidade). | ALTA | MÉDIA | Leticia |
|RF-006 | Seleção de datas de início e fim para locação. | ALTA | MÉDIA | Marytom |
|RF-007 | Verificação de disponibilidade com bloqueio de datas já reservadas. | ALTA | MÉDIA |Marytom |
|RF-008 | Cálculo automático do valor da reserva com preços diferenciados por pessoa excedente e taxa de limpeza. | ALTA | ALTA | Leticia |
|RF-009| Aceite de contrato obrigatório antes de confirmar a reserva. | ALTA | MÉDIA |Leticia |
|RF-010 | Redirecionamento para o WhatsApp com mensagem automática contendo os dados da reserva. | ALTA | ALTA | Leticia |
|RF-011 | Listagem das reservas do cliente (Minhas Reservas) com valores e status. | ALTA | MÉDIA |Marytom |
|RF-012 | Cadastro e gerenciamento de chácaras pelo proprietário (criar, editar, desativar). | ALTA | ALTA | RAFAEL |
|RF-013 | Gerenciamento (editar) as informações como características, descrições e preços a serem mostrados aos usuários. | ALTA | ALTA | RAFAEL |
|RF-014 | Upload e gerenciamento de fotos das chácaras com definição de foto de capa. | MÉDIA| MÉDIA| RAFAEL |
|RF-015 | Gerenciamento de todos os agendamentos pelo administrador com atualização de status. | ALTA | ALTA | Bruno |
|RF-016 | Relatório de reservas com contagem por status e receita do período. | ALTA | MÉDIA |Bruno|
|RF-017 | Visualização de atrações turísticas da região. | BAIXA | BAIXA |Nasson |
|RF-018 | Landing page pública com apresentação do serviço. | ALTA| BAIXA | RAFAEL |
|RF-019 | Relatório de reservas com contagem por status e histórico do cliente do período. | ALTA | MÉDIA |Nasson|

### Requisitos não Funcionais

|ID     | Descrição do Requisito  |Prioridade |
|-------|-------------------------|----|
|RNF-001| Tempo de carregamento de até 3 segundos | BAIXA | 
|RNF-002| Suporte a múltiplos usuários simultâneos |  BAIXA |
|RNF-003| Interface responsiva |  BAIXA | 
|RNF-004| Navegação simples e intuitiva |  BAIXA |
|RNF-005| Uso de HTTPS na comunicação entre cliente e servidor |  ALTA |
|RNF-006| Criptografia (hash) de senhas dos usuários |  ALTA |
|RNF-007| Conformidade com a Lei Geral de Proteção de Dados (LGPD) |  ALTA |
|RNF-008| Sistema disponível 24/7 |  BAIXA |
|RNF-009| Autenticação por token de sessão e controle de acesso por perfil |  ALTA |
|RNF-010| Validação dos dados de entrada nos formulários e na API |  ALTA |

> Os requisitos não funcionais de segurança e os requisitos de conformidade (compliance) são detalhados, com seus critérios de aceitação e rastreabilidade, no documento <a href="09-Segurança e Compliance.md">Segurança e Conformidade</a>.

## Restrições

O projeto está restrito pelos itens apresentados na tabela a seguir.

|ID| Restrição                                             |
|--|-------------------------------------------------------|
|R-01| Sistema web (navegador) |
|R-02| Backend em Python        |
|R-03| Banco de dados relacional        |
|R-04| Necessário acesso à internet        |
|R-05| Comunicação externa via WhatsApp        |
|R-06| Plataforma não processa pagamentos        |
|R-07| Atua apenas como intermediadora        |
|R-08| Confirmação depende do locador        |
|R-09| Não armazenar dados bancários        |
|R-10| Exigir autenticação para reservas        |

## Diagrama de Caso de Uso

O diagrama de casos de uso é o próximo passo após a elicitação de requisitos, que utiliza um modelo gráfico e uma tabela com as descrições sucintas dos casos de uso e dos atores. Ele contempla a fronteira do sistema e o detalhamento dos requisitos funcionais com a indicação dos atores, casos de uso e seus relacionamentos. 

![diagrama caso de uso](./img/diagrama-caso-uso.png)


## Modelo da Base de Dados
A seguir a modelagem de dados do Sistema de Aluguel de Chácaras, descrevendo as
entidades, atributos, relacionamentos e o Diagrama Entidade-Relacionamento (DER) que serve de base
para a implementação do banco de dados relacional.
O modelo foi desenvolvido a partir dos requisitos funcionais levantados e considera as principais operações
do sistema: cadastro de usuários, gerenciamento de chácaras, controle de disponibilidade, reservas,
pagamentos e avaliações.

# Para banco de dados relacional:

O diagrama abaixo apresenta as entidades, atributos e relacionamentos do sistema no formato
entidade-relacionamento. As chaves primárias (PK) estão destacadas em laranja e as chaves estrangeiras
(FK) em azul.

![Diagrama Entidade-Relacionamento](./img/DER-Diagrama-entidade-relacionamento.png)

- Apresentar o Projeto Físico da Base de Dados (estrutura das tabelas, tipos de dados, chaves primárias e estrangeiras)
