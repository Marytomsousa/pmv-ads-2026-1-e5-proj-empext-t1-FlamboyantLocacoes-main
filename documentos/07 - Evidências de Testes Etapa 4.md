# Evidências de Testes de Software - Etapa 4

Nesta documentação constam as evidências dos testes realizados de acordo com o plano de testes, demonstrando o funcionamento da aplicação em casos de sucesso e insucesso.

---

## CT-003 — Cadastro de nova chácara pelo proprietário

<table>
  <tr>
    <th colspan="6" width="1000">CT-003 - Sucesso <br>Cadastro de nova chácara pelo proprietário</th>
  </tr>
  <tr>
    <td width="170"><strong>Critérios de êxito</strong></td>
    <td colspan="5">O sistema deve salvar a chácara com sucesso, exibi-la na lista de propriedades do proprietário e torná-la visível na página de chácaras disponíveis para os usuários.</td>
  </tr>
  <tr>
    <td><strong>Responsável pela funcionalidade</strong></td>
    <td width="430">Rafael Junior Martins</td>
    <td><strong>Responsável pelo teste</strong></td>
    <td width="430">Marytom Erllem Sousa</td>
    <td width="100"><strong>Data do teste</strong></td>
    <td width="150">14/06/2026</td>
  </tr>
  <tr>
    <td width="170"><strong>Comentário</strong></td>
    <td colspan="5">O sistema está permitindo o cadastro de novas chácaras corretamente, salvando todos os dados informados e exibindo a propriedade na listagem pública.</td>
  </tr>
  <tr>
    <td colspan="6" align="center"><strong>Evidência</strong></td>
  </tr>
  <tr>
    <td colspan="6" align="center"><video src=https://github.com/user-attachments/assets/94069600-4ffe-4a52-bfb4-c098f6b11bb0


/></td>
  </tr>
</table>

<br>

<table>
  <tr>
    <th colspan="6" width="1000">CT-003 - Insucesso<br>Cadastro de chácara sem campos obrigatórios</th>
  </tr>
  <tr>
    <td width="170"><strong>Critérios de êxito</strong></td>
    <td colspan="5">O sistema deve impedir o salvamento e exibir mensagem de erro indicando os campos obrigatórios não preenchidos.</td>
  </tr>
  <tr>
    <td><strong>Responsável pela funcionalidade</strong></td>
    <td width="430">Rafael Junior Martins</td>
    <td><strong>Responsável pelo teste</strong></td>
    <td width="430">Marytom Erllem Sousa</td>
    <td width="100"><strong>Data do teste</strong></td>
    <td width="150">14/06/2026</td>
  </tr>
  <tr>
    <td width="170"><strong>Comentário</strong></td>
    <td colspan="5">O sistema está bloqueando o cadastro quando campos obrigatórios estão em branco, exibindo a validação corretamente ao usuário.</td>
  </tr>
  <tr>
    <td colspan="6" align="center"><strong>Evidência</strong></td>
  </tr>
  <tr>
    <td colspan="6" align="center"><video src="https://github.com/user-attachments/assets/c74217c9-9f48-43bb-aad1-95189b6563f0"/></td>
  </tr>
</table>


---

## CT-004 — Edição de características, descrição e preços da chácara

<table>
  <tr>
    <th colspan="6" width="1000">CT-004 - Sucesso<br>Edição de características, descrição e preços da chácara</th>
  </tr>
  <tr>
    <td width="170"><strong>Critérios de êxito</strong></td>
    <td colspan="5">O sistema deve salvar as alterações com sucesso e exibir as informações atualizadas corretamente na página de detalhes da chácara visível aos usuários.</td>
  </tr>
  <tr>
    <td><strong>Responsável pela funcionalidade</strong></td>
    <td width="430">Rafael Junior Martins</td>
    <td><strong>Responsável pelo teste</strong></td>
    <td width="430">Marytom Erllem Sousa</td>
    <td width="100"><strong>Data do teste</strong></td>
    <td width="150">14/06/2026</td>
  </tr>
  <tr>
    <td width="170"><strong>Comentário</strong></td>
    <td colspan="5">O sistema está salvando as alterações de descrição, características e preços corretamente, refletindo as mudanças na visualização do usuário.</td>
  </tr>
  <tr>
    <td colspan="6" align="center"><strong>Evidência</strong></td>
  </tr>
  <tr>
    <td colspan="6" align="center"><video src="https://github.com/user-attachments/assets/49b224cb-748b-4729-9403-fc070e09bb2b"/></td>
  </tr>
</table>

<br>

<table>
  <tr>
    <th colspan="6" width="1000">CT-004 - Insucesso<br>Edição com valor de preço inválido</th>
  </tr>
  <tr>
    <td width="170"><strong>Critérios de êxito</strong></td>
    <td colspan="5">O sistema deve impedir o salvamento e exibir mensagem de erro indicando que o valor informado é inválido.</td>
  </tr>
  <tr>
    <td><strong>Responsável pela funcionalidade</strong></td>
    <td width="430">Rafael Junior Martins</td>
    <td><strong>Responsável pelo teste</strong></td>
    <td width="430">Marytom Erllem Sousa</td>
    <td width="100"><strong>Data do teste</strong></td>
    <td width="150">14/06/2026</td>
  </tr>
  <tr>
    <td width="170"><strong>Comentário</strong></td>
    <td colspan="5">O sistema está rejeitando valores de preço inválidos (negativos ou zero), impedindo o salvamento e notificando o usuário sobre o erro.</td>
  </tr>
  <tr>
    <td colspan="6" align="center"><strong>Evidência</strong></td>
  </tr>
  <tr>
    <td colspan="6" align="center"><video src="https://github.com/user-attachments/assets/d35ef497-dc6d-42c4-82ae-a775b2e71769"/></td>
  </tr>
</table>

---

## CT-005 — Upload de fotos e definição de foto de capa da chácara

<table>
  <tr>
    <th colspan="6" width="1000">CT-005 - Sucesso<br>Upload de fotos e definição de foto de capa da chácara</th>
  </tr>
  <tr>
    <td width="170"><strong>Critérios de êxito</strong></td>
    <td colspan="5">As fotos devem ser exibidas na galeria da chácara e a foto marcada como capa deve aparecer no card da propriedade na listagem de chácaras disponíveis.</td>
  </tr>
  <tr>
    <td><strong>Responsável pela funcionalidade</strong></td>
    <td width="430">Rafael Junior Martins</td>
    <td><strong>Responsável pelo teste</strong></td>
    <td width="430">Marytom Erllem Sousa</td>
    <td width="100"><strong>Data do teste</strong></td>
    <td width="150">14/06/2026</td>
  </tr>
  <tr>
    <td width="170"><strong>Comentário</strong></td>
    <td colspan="5">O sistema está realizando o upload das fotos corretamente e aplicando a foto de capa selecionada na listagem pública da chácara.</td>
  </tr>
  <tr>
    <td colspan="6" align="center"><strong>Evidência</strong></td>
  </tr>
  <tr>
    <td colspan="6" align="center"><video src="https://github.com/user-attachments/assets/b78c9a8d-3753-46ff-827a-0ad75b577ee1"/></td>
  </tr>
</table>

<br>

<table>
  <tr>
    <th colspan="6" width="1000">CT-005 - Insucesso<br>Upload de arquivo com formato ou tamanho inválido</th>
  </tr>
  <tr>
    <td width="170"><strong>Critérios de êxito</strong></td>
    <td colspan="5">O sistema deve rejeitar o arquivo e exibir mensagem de erro informando o formato aceito (JPG, PNG, WEBP) e o tamanho máximo permitido (5 MB).</td>
  </tr>
  <tr>
    <td><strong>Responsável pela funcionalidade</strong></td>
    <td width="430">Rafael Junior Martins</td>
    <td><strong>Responsável pelo teste</strong></td>
    <td width="430">Marytom Erllem Sousa</td>
    <td width="100"><strong>Data do teste</strong></td>
    <td width="150">14/06/2026</td>
  </tr>
  <tr>
    <td width="170"><strong>Comentário</strong></td>
    <td colspan="5">O sistema está rejeitando arquivos com formato não suportado ou tamanho acima do limite, exibindo a mensagem de validação adequada ao usuário.</td>
  </tr>
  <tr>
    <td colspan="6" align="center"><strong>Evidência</strong></td>
  </tr>
  <tr>
    <td colspan="6" align="center"><video src="https://github.com/user-attachments/assets/9bea2f59-7eef-4f5d-86e9-6f348d6b145e"/></td>
  </tr>
</table>

<table>
  <tr>
    <th colspan="6" width="1000">CT-006 - Sucesso<br>Visualização de Detalhes da Chácara</th>
  </tr>
  <tr>
    <td width="170"><strong>Critérios de êxito</strong></td>
    <td colspan="5">O sistema deve exibir todas as informações da chácara selecionada, incluindo características, preços e disponibilidade.</td>
  </tr>
  <tr>
    <td><strong>Responsável pela funcionalidade</strong></td>
    <td width="430">Leticia Santos</td>
    <td><strong>Responsável pelo teste</strong></td>
    <td width="430">Rafael Júnior Martins</td>
    <td width="100"><strong>Data do teste</strong></td>
    <td width="150">14/06/2026</td>
  </tr>
  <tr>
    <td width="170"><strong>Comentário</strong></td>
    <td colspan="5">Ao selecionar uma chácara da lista, o sistema apresentou corretamente todas as informações relacionadas ao imóvel, incluindo características, preços e disponibilidade.</td>
  </tr>
  <tr>
    <td colspan="6" align="center"><strong>Evidência</strong></td>
  </tr>
  <tr>
    <td colspan="6" align="center"><video src="https://github.com/user-attachments/assets/79ef0ed9-fcdb-4c5c-88e4-307de3bc7451"/></td>
  </tr>
</table>
     
<table>
  <tr>
    <th colspan="6" width="1000">CT-007 - Sucesso<br>Cálculo Automático do Valor da Reserva</th>
  </tr>
  <tr>
    <td width="170"><strong>Critérios de êxito</strong></td>
    <td colspan="5">O sistema deve calcular automaticamente o valor total da reserva considerando o número de hóspedes, valores adicionais por pessoa excedente e a taxa de limpeza.</td>
  </tr>
  <tr>
    <td><strong>Responsável pela funcionalidade</strong></td>
    <td width="430">Leticia Santos</td>
    <td><strong>Responsável pelo teste</strong></td>
    <td width="430">Rafael Júnior Martins</td>
    <td width="100"><strong>Data do teste</strong></td>
    <td width="150">14/06/2026</td>
  </tr>
  <tr>
    <td width="170"><strong>Comentário</strong></td>
    <td colspan="5">Ao informar as datas da reserva e a quantidade de hóspedes, o sistema calculou corretamente o valor total, incluindo a taxa de limpeza e os valores adicionais para hóspedes excedentes.</td>
  </tr>
  <tr>
    <td colspan="6" align="center"><strong>Evidência</strong></td>
  </tr>
  <tr>
    <td colspan="6" align="center"><video src="https://github.com/user-attachments/assets/5d2dd90d-dfc8-4d40-b0aa-106a34277e0d"/></td>
  </tr>
</table>
```
<table>
  <tr>
    <th colspan="6" width="1000">CT-008 - Sucesso<br>Aceite Obrigatório do Contrato</th>
  </tr>
  <tr>
    <td width="170"><strong>Critérios de êxito</strong></td>
    <td colspan="5">O sistema deve permitir a confirmação da reserva somente após o usuário aceitar os termos do contrato.</td>
  </tr>
  <tr>
    <td><strong>Responsável pela funcionalidade</strong></td>
    <td width="430">Leticia Santos</td>
    <td><strong>Responsável pelo teste</strong></td>
    <td width="430">Rafael Júnior Martins</td>
    <td width="100"><strong>Data do teste</strong></td>
    <td width="150">14/06/2026</td>
  </tr>
  <tr>
    <td width="170"><strong>Comentário</strong></td>
    <td colspan="5">Durante o processo de reserva, o sistema apresentou o contrato ao usuário e permitiu a confirmação da reserva somente após o aceite dos termos, atendendo ao requisito funcional.</td>
  </tr>
  <tr>
    <td colspan="6" align="center"><strong>Evidência</strong></td>
  </tr>
  <tr>
    <td colspan="6" align="center"><video src="https://github.com/user-attachments/assets/74f4c849-efb5-49e9-af70-0138976aea2a"/></td>
  </tr>
</table>
```
```html id="rf010teste"
<table>
  <tr>
    <th colspan="6" width="1000">CT-009 - Sucesso<br>Redirecionamento para WhatsApp com Dados da Reserva</th>
  </tr>
  <tr>
    <td width="170"><strong>Critérios de êxito</strong></td>
    <td colspan="5">O sistema deve redirecionar o usuário para o WhatsApp com uma mensagem automática contendo os dados da reserva preenchidos corretamente.</td>
  </tr>
  <tr>
    <td><strong>Responsável pela funcionalidade</strong></td>
    <td width="430">Leticia Santos</td>
    <td><strong>Responsável pelo teste</strong></td>
    <td width="430">Rafael Júnior Martins</td>
    <td width="100"><strong>Data do teste</strong></td>
    <td width="150">14/06/2026</td>
  </tr>
  <tr>
    <td width="170"><strong>Comentário</strong></td>
    <td colspan="5">Após a confirmação da reserva, o sistema realizou o redirecionamento para o WhatsApp e preencheu automaticamente a mensagem com os dados da reserva, permitindo o contato direto com o responsável pela chácara.</td>
  </tr>
  <tr>
    <td colspan="6" align="center"><strong>Evidência</strong></td>
  </tr>
  <tr>
    <td colspan="6" align="center"><video src="https://github.com/user-attachments/assets/14d2ae30-fad1-4c35-8390-eb4270b44874"/></td>
  </tr>
</table>
      
CT-010 — CHECK-IN | CHECK-OUT
<table>
  <tr>
    <th colspan="6" width="1000">CT-010 - Sucesso CHECK-IN | CHECK-OUT <br>O usuário consegue visualizar as datas disponíveis para locação, o sistema impede a seleção de datas já reservadas ou indisponíveis, a data de saída deve ser posterior à data de entrada, o sistema calcula automaticamente a quantidade de diárias com base nas datas selecionadas, o valor total da locação é atualizado após a seleção das datas.</th>
  </tr>
  <tr>
    <td width="170"><strong>Critérios de êxito</strong></td>
    <td colspan="5">Então o sistema deve exibir o período escolhido, a quantidade de diárias e o valor total da locação.</td>
  </tr>
  <tr>
    <td><strong>Responsável pela funcionalidade</strong></td>
    <td width="430">Marytom Erllem Sousa</td>
    <td><strong>Responsável pelo teste</strong></td>
    <td width="430">Leticia Rodrigues de Oliveira Santos</td>
    <td width="100"><strong>Data do teste</strong></td>
    <td width="150">14/06/2026</td>
  </tr>
  <tr>
    <td width="170"><strong>Comentário</strong></td>
    <td colspan="5">O sistema está permitindo o cadastro de novas chácaras corretamente, salvando todos os dados informados e exibindo a propriedade na listagem pública.</td>
  </tr>
  <tr>
    <td colspan="6" align="center"><strong>Evidência</strong></td>
  </tr>
  <tr>
    <td colspan="6" align="center"><video src=https://github.com/user-attachments/assets/0e1842ba-c216-4d06-8bef-eef9d5455851

/></td>
  </tr>
</table>

<br>

<table>
  <tr>
    <th colspan="6" width="1000">CT-010 - Insucesso<br>Cadastro de chácara sem campos obrigatórios</th>
  </tr>
  <tr>
    <td width="170"><strong>Critérios de êxito</strong></td>
    <td colspan="5">O sistema deve impedir o salvamento e exibir mensagem de erro indicando os campos obrigatórios não preenchidos.</td>
  </tr>
  <tr>
    <td><strong>Responsável pela funcionalidade</strong></td>
    <td width="430">Marytom Erllem Sousa</td>
    <td><strong>Responsável pelo teste</strong></td>
    <td width="430">Leticia Rodrigues de Oliveira Santos</td>
    <td width="100"><strong>Data do teste</strong></td>
    <td width="150">14/06/2026</td>
  </tr>
  <tr>
    <td width="170"><strong>Comentário</strong></td>
    <td colspan="5">O sistema está bloqueando o cadastro quando campos obrigatórios estão em branco, exibindo a validação corretamente ao usuário.</td>
  </tr>
  <tr>
    <td colspan="6" align="center"><strong>Evidência</strong></td>
  </tr>
  <tr>
    <td colspan="6" align="center"><video src="https://github.com/user-attachments/assets/c74217c9-9f48-43bb-aad1-95189b6563f0"/></td>
  </tr>
</table>


```
