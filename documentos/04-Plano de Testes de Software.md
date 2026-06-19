# Planos de Testes de Software

Este documento apresenta os casos de testes utilizados na realização da verificação e validação da aplicação. Escolha cenários de testes que demonstrem os requisitos sendo satisfeitos bem como o tratamento de erros (robustez da aplicação).

### Tipo de Teste
- **Sucesso**: Tem o objetivo de verificar se as funcionalidades funcionam corretamente.
- **Insucesso**: Tem o objetivo de verificar se o sistema trata erros de maneira correta.


### Plano de Teste – Reserva de Chácaras
### ETAPA 2 – Casos de Teste de Sucesso
<table> <tr> <th colspan="2" width="1000">CT-002 - S<br>Fluxo completo de reserva de chácara</th> </tr> <tr> <td width="150"><strong>Descrição</strong></td> <td>Este caso de teste verifica se o usuário consegue realizar o fluxo completo de reserva de uma chácara, desde a seleção até a visualização no dashboard.</td> </tr> <tr> <td><strong>Responsável Caso de Teste</strong></td> <td>Leticia Santos</td> </tr> <tr> <td><strong>Tipo do Teste</strong></td> <td>Sucesso</td> </tr> <tr> <td><strong>Requisitos associados</strong></td> <td> RF-002: O usuário deve conseguir visualizar chácaras<br> RF-003: O usuário deve conseguir realizar login<br> RF-004: O usuário deve conseguir realizar uma reserva<br> RF-005: O usuário deve visualizar suas reservas no dashboard </td> </tr> <tr> <td><strong>Passos</strong></td> <td> 1. Iniciar o projeto no Visual Studio Code utilizando Git Bash.<br> 2. Executar o comando <strong>npm run dev</strong>.<br> 3. Acessar o sistema em http://localhost:5173/.<br> 4. Entrar na seção "Chácaras".<br> 5. Selecionar uma chácara (ex: Rancho).<br> 6. Caso não esteja logado, realizar login.<br> 7. Acessar "Minhas Reservas → Nova Reserva".<br> 8. Visualizar as informações da chácara.<br> 9. Preencher os dados da reserva:<br> - Data de início<br> - Data de término<br> - Quantidade de hóspedes<br> - Observações<br> 10. Avançar para o contrato.<br> 11. Ler e aceitar os termos.<br> 12. Confirmar a solicitação.<br> 13. Acessar o dashboard do usuário. </td> </tr> <tr> <td><strong>Dados de teste</strong></td> <td> - Usuário previamente cadastrado<br> - Datas válidas disponíveis no calendário<br> - Número de hóspedes válido </td> </tr> <tr> <td><strong>Critérios de êxito</strong></td> <td> O sistema deve:<br> - Exibir a confirmação da reserva<br> - Mostrar os dados da hospedagem corretamente<br> - Registrar a reserva no dashboard com status "Pendente" </td> </tr> </table>

### Casos de Teste de Insucesso

<table> <tr> <th colspan="2" width="1000">CT-002 - I01<br>Reserva sem login</th> </tr> <tr> <td><strong>Descrição</strong></td> <td>Verifica se o sistema impede a reserva quando o usuário não está autenticado.</td> </tr> <tr> <td><strong>Responsável Caso de Teste</strong></td> <td>Leticia Santos</td> </tr> <tr> <td><strong>Tipo do Teste</strong></td> <td>Insucesso</td> </tr> <tr> <td><strong>Requisitos associados</strong></td> <td>RF-003: O usuário deve estar autenticado para realizar reservas</td> </tr> <tr> <td><strong>Passos</strong></td> <td> 1. Acessar o sistema.<br> 2. Ir até a seção "Chácaras".<br> 3. Selecionar uma chácara.<br> 4. Tentar iniciar uma reserva sem estar logado. </td> </tr> <tr> <td><strong>Dados de teste</strong></td> <td>Usuário não autenticado</td> </tr> <tr> <td><strong>Critérios de êxito</strong></td> <td>O sistema deve redirecionar o usuário para a tela de login.</td> </tr> </table> <br> <table> <tr> <th colspan="2" width="1000">CT-002 - I02<br>Datas inválidas na reserva</th> </tr> <tr> <td><strong>Descrição</strong></td> <td>Verifica o comportamento do sistema ao inserir datas inválidas na reserva.</td> </tr> <tr> <td><strong>Responsável Caso de Teste</strong></td> <td>Leticia Santos</td> </tr> <tr> <td><strong>Tipo do Teste</strong></td> <td>Insucesso</td> </tr> <tr> <td><strong>Requisitos associados</strong></td> <td>RF-004: O sistema deve validar os dados da reserva</td> </tr> <tr> <td><strong>Passos</strong></td> <td> 1. Realizar login.<br> 2. Iniciar uma nova reserva.<br> 3. Inserir data de término anterior à data de início.<br> 4. Tentar avançar. </td> </tr> <tr> <td><strong>Dados de teste</strong></td> <td> - Data início: 10/10/2026<br> - Data término: 05/10/2026 </td> </tr> <tr> <td><strong>Critérios de êxito</strong></td> <td>O sistema não ira permitir colocar uma data anterior.</td> </tr> </table> <br> <table> <tr> <th colspan="2" width="1000">CT-002 - I03<br>Confirmação sem aceitar contrato</th> </tr> <tr> <td><strong>Descrição</strong></td> <td>Verifica se o sistema impede a confirmação da reserva sem aceitação dos termos.</td> </tr> <tr> <td><strong>Responsável Caso de Teste</strong></td> <td>Leticia Santos</td> </tr> <tr> <td><strong>Tipo do Teste</strong></td> <td>Insucesso</td> </tr> <tr> <td><strong>Requisitos associados</strong></td> <td>RF-004: O usuário deve aceitar os termos do contrato</td> </tr> <tr> <td><strong>Passos</strong></td> <td> 1. Realizar login.<br> 2. Preencher os dados da reserva.<br> 3. Avançar para o contrato.<br> 4. Não marcar a caixa de aceitação.<br> 5. Tentar confirmar. </td> </tr> <tr> <td><strong>Dados de teste</strong></td> <td>Campos preenchidos corretamente, mas sem aceitar termos</td> </tr> <tr> <td><strong>Critérios de êxito</strong></td> <td>O sistema deve impedir a confirmação e exibir 🚫.</td> </tr> </table>

### ETAPA 4
### Plano de Teste – Gerenciamento de Chácaras e Fotos
### Casos de Teste de Sucesso

<table>
  <tr>
    <th colspan="2" width="1000">CT-003 - S<br>Cadastro de nova chácara pelo proprietário</th>
  </tr>
  <tr>
    <td width="150"><strong>Descrição</strong></td>
    <td>Este caso de teste verifica se o administrador/proprietário consegue cadastrar uma nova chácara no sistema com todas as informações obrigatórias.</td>
  </tr>
  <tr>
    <td><strong>Responsável Caso de Teste</strong></td>
    <td>Rafael Junior Martins</td>
  </tr>
  <tr>
    <td><strong>Tipo do Teste</strong></td>
    <td>Sucesso</td>
  </tr>
  <tr>
    <td><strong>Requisitos associados</strong></td>
    <td>RF-013: O proprietário deve conseguir cadastrar e gerenciar chácaras (criar, editar, desativar).</td>
  </tr>
  <tr>
    <td><strong>Passos</strong></td>
    <td>
      1. Acessar o sistema em http://localhost:5173/.<br>
      2. Realizar login com credenciais de administrador.<br>
      3. Acessar o menu lateral "Chacarás".<br>
      4. Clicar no botão "+ Nova chácara".<br>
      5. Preencher os campos obrigatórios: nome .<br>
      6. Informar capacidade, número de quartos, banheiros e vagas.<br>
      7. Definir o valor da diária padrão e a taxa de limpeza.<br>
      8. Clicar no botão "Salvar".
    </td>
  </tr>
  <tr>
    <td><strong>Dados de teste</strong></td>
    <td>
      - <strong>CPF/E-mail:</strong> Credencial de admin cadastrada na base<br>
      - <strong>Nome:</strong> Chácara Teste Flamboyant<br>
      - <strong>Capacidade:</strong> 10 pessoas<br>
      - <strong>Diária padrão:</strong> R$ 800,00<br>
      - <strong>Taxa de limpeza:</strong> R$ 150,00
    </td>
  </tr>
  <tr>
    <td><strong>Critérios de êxito</strong></td>
    <td>O sistema deve salvar a chácara com sucesso, exibi-la na lista de propriedades do proprietário e torná-la visível na página de chácaras disponíveis para os usuários.</td>
  </tr>
</table>

<br>

<table>
  <tr>
    <th colspan="2" width="1000">CT-004 - S<br>Edição de características, descrição e preços da chácara</th>
  </tr>
  <tr>
    <td width="150"><strong>Descrição</strong></td>
    <td>Este caso de teste verifica se o administrador consegue editar as informações de uma chácara já cadastrada — incluindo descrição, características e preços — e se as alterações são refletidas corretamente para os usuários.</td>
  </tr>
  <tr>
    <td><strong>Responsável Caso de Teste</strong></td>
    <td>Rafael Junior Martins</td>
  </tr>
  <tr>
    <td><strong>Tipo do Teste</strong></td>
    <td>Sucesso</td>
  </tr>
  <tr>
    <td><strong>Requisitos associados</strong></td>
    <td>RF-014: O administrador deve conseguir editar as características, descrição e preços da chácara a serem exibidos aos usuários.</td>
  </tr>
  <tr>
    <td><strong>Passos</strong></td>
    <td>
      1. Acessar o sistema em http://localhost:5173/.<br>
      2. Realizar login com credenciais de administrador.<br>
      3. Acessar o menu lateral "Chácaras".<br>
      4. Selecionar uma chácara existente na lista.<br>
      5. Editar o campo de descrição da propriedade.<br>
      6. Alterar as características: número de quartos, banheiros, vagas e capacidade de hóspedes.<br>
      7. Alterar os preços: diária padrão, diária seg–qui, diária sex–dom e taxa de limpeza.<br>
      8. Clicar no botão "Salvar Alterações".
    </td>
  </tr>
  <tr>
    <td><strong>Dados de teste</strong></td>
    <td>
      - <strong>CPF/E-mail:</strong> Credencial de admin cadastrada na base<br>
      - <strong>Nova descrição:</strong> "Espaço amplo com piscina aquecida e área gourmet"<br>
      - <strong>Quartos:</strong> 4 | <strong>Banheiros:</strong> 3 | <strong>Capacidade:</strong> 15 pessoas<br>
      - <strong>Diária padrão:</strong> R$ 950,00 | <strong>Diária sex–dom:</strong> R$ 1.200,00<br>
      - <strong>Taxa de limpeza:</strong> R$ 200,00
    </td>
  </tr>
  <tr>
    <td><strong>Critérios de êxito</strong></td>
    <td>O sistema deve salvar as alterações com sucesso e exibir as informações atualizadas corretamente na página de detalhes da chácara visível aos usuários.</td>
  </tr>
</table>

<br>

<table>
  <tr>
    <th colspan="2" width="1000">CT-005 - S<br>Upload de fotos e definição de foto de capa da chácara</th>
  </tr>
  <tr>
    <td width="150"><strong>Descrição</strong></td>
    <td>Este caso de teste verifica se o administrador consegue fazer upload de fotos para uma chácara e definir uma delas como foto de capa, que será exibida no card da chácara na listagem.</td>
  </tr>
  <tr>
    <td><strong>Responsável Caso de Teste</strong></td>
    <td>Rafael Junior Martins</td>
  </tr>
  <tr>
    <td><strong>Tipo do Teste</strong></td>
    <td>Sucesso</td>
  </tr>
  <tr>
    <td><strong>Requisitos associados</strong></td>
    <td>RF-015: O administrador deve conseguir fazer upload e gerenciar fotos das chácaras, incluindo a definição da foto de capa.</td>
  </tr>
  <tr>
    <td><strong>Passos</strong></td>
    <td>
      1. Acessar o sistema em http://localhost:5173/.<br>
      2. Realizar login com credenciais de administrador.<br>
      3. Acessar o menu lateral "Chácaras".<br>
      4. Selecionar uma chácara existente na lista.<br>
      5. Acessar a seção de " Galeria de fotos".<br>
      6. Clicar no botão de upload e selecionar uma imagem (JPG, PNG ou WEBP, até 5 MB).<br>
      7. Aguardar o envio e confirmar que a foto aparece na galeria.<br>
      8. Repetir o upload para adicionar mais de uma foto.<br>
      9. Clicar na opção "Definir como capa" em uma das fotos enviadas.
    </td>
  </tr>
  <tr>
    <td><strong>Dados de teste</strong></td>
    <td>
      - <strong>CPF/E-mail:</strong> Credencial de proprietário ou admin cadastrada na base<br>
      - <strong>Arquivo 1:</strong> imagem JPG válida com menos de 5 MB<br>
      - <strong>Arquivo 2:</strong> imagem PNG válida com menos de 5 MB
    </td>
  </tr>
  <tr>
    <td><strong>Critérios de êxito</strong></td>
    <td>As fotos devem ser exibidas na galeria da chácara e a foto marcada como capa deve aparecer no card da propriedade na listagem de chácaras disponíveis.</td>
  </tr>
</table>

### Casos de Teste de Insucesso

<table>
  <tr>
    <th colspan="2" width="1000">CT-003 - I01<br>Cadastro de chácara sem campos obrigatórios</th>
  </tr>
  <tr>
    <td width="150"><strong>Descrição</strong></td>
    <td>Verifica se o sistema impede o cadastro de uma chácara quando campos obrigatórios não são preenchidos.</td>
  </tr>
  <tr>
    <td><strong>Responsável Caso de Teste</strong></td>
    <td>Rafael Junior Martins</td>
  </tr>
  <tr>
    <td><strong>Tipo do Teste</strong></td>
    <td>Insucesso</td>
  </tr>
  <tr>
    <td><strong>Requisitos associados</strong></td>
    <td>RF-013: O sistema deve validar os dados obrigatórios antes de salvar a chácara.</td>
  </tr>
  <tr>
    <td><strong>Passos</strong></td>
    <td>
      1. Realizar login como administrador.<br>
      2. Acessar "Chácaras".<br>
      3. Clicar em "Nova Propriedade".<br>
      4. Deixar o campo "Nome" em branco.<br>
      5. Tentar salvar.
    </td>
  </tr>
  <tr>
    <td><strong>Dados de teste</strong></td>
    <td>Formulário com o campo Nome vazio</td>
  </tr>
  <tr>
    <td><strong>Critérios de êxito</strong></td>
    <td>O sistema deve impedir o salvamento e exibir mensagem de erro indicando os campos obrigatórios não preenchidos.</td>
  </tr>
</table>

<br>

<table>
  <tr>
    <th colspan="2" width="1000">CT-004 - I01<br>Edição com valor de preço inválido</th>
  </tr>
  <tr>
    <td width="150"><strong>Descrição</strong></td>
    <td>Verifica se o sistema impede a edição de uma chácara quando um valor de preço inválido (negativo ou zero) é informado.</td>
  </tr>
  <tr>
    <td><strong>Responsável Caso de Teste</strong></td>
    <td>Rafael Junior Martins</td>
  </tr>
  <tr>
    <td><strong>Tipo do Teste</strong></td>
    <td>Insucesso</td>
  </tr>
  <tr>
    <td><strong>Requisitos associados</strong></td>
    <td>RF-014: O sistema deve validar os preços informados antes de salvar as alterações.</td>
  </tr>
  <tr>
    <td><strong>Passos</strong></td>
    <td>
      1. Realizar login como administrador.<br>
      2. Acessar "Chácaras" e selecionar uma chácara.<br>
      3. Acessar a seção de preços.<br>
      4. Deixar campo "Diária padrão" em branco.<br>
      5. Tentar salvar.
    </td>
  </tr>
  <tr>
    <td><strong>Dados de teste</strong></td>
    <td>
      - <strong>Diária padrão:</strong> -100
    </td>
  </tr>
  <tr>
    <td><strong>Critérios de êxito</strong></td>
    <td>O sistema deve impedir o salvamento e exibir mensagem de erro indicando que o valor informado é inválido.</td>
  </tr>
</table>

<br>

<table>
  <tr>
    <th colspan="2" width="1000">CT-005 - I01<br>Upload de arquivo com formato ou tamanho inválido</th>
  </tr>
  <tr>
    <td width="150"><strong>Descrição</strong></td>
    <td>Verifica se o sistema impede o upload de fotos com formato não suportado ou tamanho acima do limite permitido de 5 MB.</td>
  </tr>
  <tr>
    <td><strong>Responsável Caso de Teste</strong></td>
    <td>Rafael Junior Martins</td>
  </tr>
  <tr>
    <td><strong>Tipo do Teste</strong></td>
    <td>Insucesso</td>
  </tr>
  <tr>
    <td><strong>Requisitos associados</strong></td>
    <td>RF-015: O sistema deve validar o formato e o tamanho dos arquivos enviados.</td>
  </tr>
  <tr>
    <td><strong>Passos</strong></td>
    <td>
      1. Realizar login como admininstrador.<br>
      2. Acessar "Chácaras" e selecionar uma chácara.<br>
      3. Acessar a seção de fotos.<br>
      4. Cenário A: tentar fazer upload de um arquivo PDF ou GIF (formato não suportado).<br>
      5. Cenário B: tentar fazer upload de uma imagem JPG com mais de 5 MB.
    </td>
  </tr>
  <tr>
    <td><strong>Dados de teste</strong></td>
    <td>
      - <strong>Cenário A:</strong> Arquivo no formato PDF ou GIF<br>
      - <strong>Cenário B:</strong> Imagem JPG com tamanho superior a 5 MB
    </td>
  </tr>
  <tr>
    <td><strong>Critérios de êxito</strong></td>
    <td>O sistema deve rejeitar o arquivo e exibir mensagem de erro informando o formato aceito (JPG, PNG, WEBP) e o tamanho máximo permitido (5 MB).</td>
  </tr>
</table>

<table>
<tr>
<th colspan="2" width="1000">CT-006 - Visualização de Chácaras</th>
</tr>

<tr>
<td width="150"><strong>Descrição</strong></td>
<td>Este caso de teste verifica se o usuário consegue visualizar a listagem de chácaras disponíveis.</td>
</tr>

<tr>
<td><strong>Responsável Caso de Teste</strong></td>
<td>Leticia Santos</td>
</tr>

<tr>
<td><strong>Tipo do Teste</strong></td>
<td>Sucesso</td>
</tr>

<tr>
<td><strong>Requisitos associados</strong></td>
<td>RF-005: O usuário deve conseguir visualizar chácaras disponíveis</td>
</tr>

<tr>
<td><strong>Passos</strong></td>
<td>
1. Acessar a página de listagem de chácaras.
</td>
</tr>

<tr>
<td><strong>Dados de teste</strong></td>
<td>
- Chácaras cadastradas no sistema
</td>
</tr>

<tr>
<td><strong>Critérios de êxito</strong></td>
<td>
As chácaras são exibidas com foto de capa, descrição e preço corretamente.
</td>
</tr>
</table>

<table>
<tr>
<th colspan="2" width="1000">CT-007 - Visualização de Detalhes da Chácara</th>
</tr>

<tr>
<td width="150"><strong>Descrição</strong></td>
<td>Este caso de teste verifica se o usuário consegue visualizar os detalhes completos de uma chácara selecionada.</td>
</tr>

<tr>
<td><strong>Responsável Caso de Teste</strong></td>
<td>Leticia Santos</td>
</tr>

<tr>
<td><strong>Tipo do Teste</strong></td>
<td>Sucesso</td>
</tr>

<tr>
<td><strong>Requisitos associados</strong></td>
<td>RF-005: O usuário deve conseguir visualizar os detalhes de uma chácara</td>
</tr>

<tr>
<td><strong>Passos</strong></td>
<td>
1. Selecionar uma chácara da lista.
</td>
</tr>

<tr>
<td><strong>Dados de teste</strong></td>
<td>
- Chácara cadastrada no sistema
</td>
</tr>

<tr>
<td><strong>Critérios de êxito</strong></td>
<td>
O sistema exibe todas as informações da chácara, incluindo características, preços e disponibilidade.
</td>
</tr>
</table>
```
```html
<table>
<tr>
<th colspan="2" width="1000">CT-008 - Cálculo Automático do Valor da Reserva</th>
</tr>

<tr>
<td width="150"><strong>Descrição</strong></td>
<td>Este caso de teste verifica se o sistema calcula automaticamente o valor total da reserva considerando hóspedes excedentes e taxa de limpeza.</td>
</tr>

<tr>
<td><strong>Responsável Caso de Teste</strong></td>
<td>Leticia Santos</td>
</tr>

<tr>
<td><strong>Tipo do Teste</strong></td>
<td>Sucesso</td>
</tr>

<tr>
<td><strong>Requisitos associados</strong></td>
<td>RF-008: Cálculo automático do valor da reserva com preços diferenciados por pessoa excedente e taxas de limpeza.</td>
</tr>

<tr>
<td><strong>Passos</strong></td>
<td>
1. Selecionar uma chácara.<br>
2. Informar as datas da reserva.<br>
3. Informar uma quantidade de hóspedes acima da capacidade padrão.<br>
4. Prosseguir para a tela de resumo da reserva.
</td>
</tr>

<tr>
<td><strong>Dados de teste</strong></td>
<td>
- Chácara com taxa de limpeza cadastrada.<br>
- Valor adicional por hóspede excedente cadastrado.
</td>
</tr>

<tr>
<td><strong>Critérios de êxito</strong></td>
<td>
O sistema calcula automaticamente o valor total da reserva incluindo taxa de limpeza e valores adicionais por hóspedes excedentes.
</td>
</tr>
</table>

<table>
<tr>
<th colspan="2" width="1000">CT-009 - Aceite do Contrato da Reserva</th>
</tr>

<tr>
<td width="150"><strong>Descrição</strong></td>
<td>Este caso de teste verifica se o usuário consegue aceitar o contrato antes de confirmar a reserva.</td>
</tr>

<tr>
<td><strong>Responsável Caso de Teste</strong></td>
<td>Leticia Santos</td>
</tr>

<tr>
<td><strong>Tipo do Teste</strong></td>
<td>Sucesso</td>
</tr>

<tr>
<td><strong>Requisitos associados</strong></td>
<td>RF-009: Aceite obrigatório do contrato antes da confirmação da reserva.</td>
</tr>

<tr>
<td><strong>Passos</strong></td>
<td>
1. Preencher os dados da reserva.<br>
2. Avançar para a tela de contrato.<br>
3. Ler os termos apresentados.<br>
4. Marcar a opção de aceite do contrato.<br>
5. Confirmar a reserva.
</td>
</tr>

<tr>
<td><strong>Dados de teste</strong></td>
<td>
- Usuário autenticado.<br>
- Reserva preenchida corretamente.
</td>
</tr>

<tr>
<td><strong>Critérios de êxito</strong></td>
<td>
O sistema permite a confirmação da reserva somente após o aceite do contrato.
</td>
</tr>
</table>

<table>
<tr>
<th colspan="2" width="1000">CT-010 - Redirecionamento para WhatsApp</th>
</tr>

<tr>
<td width="150"><strong>Descrição</strong></td>
<td>Este caso de teste verifica se o sistema redireciona o usuário para o WhatsApp com uma mensagem automática contendo os dados da reserva.</td>
</tr>

<tr>
<td><strong>Responsável Caso de Teste</strong></td>
<td>Leticia Santos</td>
</tr>

<tr>
<td><strong>Tipo do Teste</strong></td>
<td>Sucesso</td>
</tr>

<tr>
<td><strong>Requisitos associados</strong></td>
<td>RF-010: Redirecionamento para o WhatsApp com mensagem automática contendo os dados da reserva.</td>
</tr>

<tr>
<td><strong>Passos</strong></td>
<td>
1. Concluir o preenchimento da reserva.<br>
2. Confirmar a reserva.<br>
3. A pagina será direcionada para o contato via WhatsApp.
</td>
</tr>

<tr>
<td><strong>Dados de teste</strong></td>
<td>
- Reserva criada com sucesso.<br>
- Número de WhatsApp configurado no sistema.
</td>
</tr>

<tr>
<td><strong>Critérios de êxito</strong></td>
<td>
O sistema abre o WhatsApp automaticamente contendo os dados da reserva preenchidos na mensagem.
</td>
</tr>
</table>
```


