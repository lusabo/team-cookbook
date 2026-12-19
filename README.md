# TeamCookBook

Um livro de receitas técnicas da equipe em que nenhuma alteração vale antes de ser revisada. Você edita uma receita em um formulário; a aplicação transforma a edição em um Pull Request (PR), o GitHub valida o arquivo e outra pessoa aprova. Só depois do merge a nova versão aparece para todos.

É um exemplo didático que acompanha o artigo [Os desenvolvedores resolveram esse problema há 20 anos. Por que produto ainda não?](https://www.linkedin.com/pulse/os-desenvolvedores-resolveram-esse-problema-h%25C3%25A1-20-anos-luciano-borges-showe). Não tem servidor nem banco de dados: o GitHub Pages hospeda o formulário, o Git guarda as receitas e o PR faz o papel de fluxo de aprovação.

> **Use apenas dados fictícios.** O seu fork e o site publicado são públicos: qualquer pessoa pode ler o conteúdo.

## O que há aqui

| Pasta ou arquivo | Para que serve |
| --- | --- |
| `docs/` | O site: `index.html` (formulário) e `app.js` (conversa com a API do GitHub). |
| `receitas/` | Os dados: um arquivo JSON por receita. |
| `schemas/` | `receita.schema.json`, as regras que toda receita deve cumprir. |
| `.github/workflows/` | `validar-receitas.yml`, que manda o GitHub validar as receitas a cada PR. |
| `validar.py` | O programa que o workflow executa. |

## 1. Crie a sua cópia

Tudo nesta parte é feito pelo navegador, sem instalar nada.

1. **Faça o fork.** No topo desta página, clique em **Fork**, escolha sua conta em **Owner**, mantenha o nome `team-cookbook` e clique em **Create fork**.
2. **Habilite o Actions.** No seu fork, abra a aba **Actions** e clique em **I understand my workflows, go ahead and enable them**.
3. **Publique o site.** Em **Settings → Pages**, na seção **Build and deployment**, selecione **Deploy from a branch**, a branch `main` e a pasta `/docs`. Clique em **Save**.

Em alguns minutos o site estará em `https://seu-usuario.github.io/team-cookbook/`. Você já pode abrir e consultar as receitas: repositórios públicos aceitam leitura sem token.

## 2. Ligue o fluxo de aprovação

Para ver o fluxo completo você precisa de duas contas do GitHub: uma propõe, a outra revisa. O GitHub não deixa ninguém aprovar o próprio PR.

> **Está sozinho?** Pule o passo 6. Você ainda verá a branch, o PR e a validação automática, e poderá fazer o merge por conta própria.

4. **Convide quem vai revisar.** Em **Settings → Collaborators**, adicione a outra pessoa. Ela revisa pelo próprio GitHub e não precisa de token.
5. **Rode a validação uma vez.** Em **Actions → Validar receitas**, clique em **Run workflow**. Isso faz a verificação existir para o passo seguinte.
6. **Proteja a `main`.** Em **Settings → Branches**, crie uma regra para `main` com estas opções:
   - PR obrigatório, com uma aprovação;
   - descarte de aprovações antigas quando a proposta for alterada;
   - resolução obrigatória das conversas;
   - verificação obrigatória **Validar receitas JSON**;
   - sem exceção para administradores.

   Se a verificação não aparecer na busca, envie uma primeira proposta pelo formulário e volte a este passo.
7. **Crie o seu token.** Na sua conta, em **Settings → Developer settings → Personal access tokens → Fine-grained tokens**, gere um token:
   - com validade curta;
   - restrito ao repositório `team-cookbook` (**Only select repositories**);
   - com **Contents** e **Pull requests** em **Read and write**, e nada mais.

   Não dê ao token permissão sobre workflows.

Um token granular só alcança repositórios da própria conta ou de uma organização da qual você é membro. Por isso, em um fork pessoal, só o dono consegue propor pelo formulário. Para que mais pessoas proponham, faça o fork em uma organização com todos como membros.

## 3. Use

1. **Conecte.** Abra o site e preencha:
   - proprietário: o login da conta ou organização, sem URL;
   - repositório;
   - token;
   - login de quem vai revisar, sem `@` (opcional).

   Depois, teste a conexão. O teste só lê; apenas uma gravação confirma que o token pode escrever.
2. **Proponha.** Escolha uma receita ou clique em **Nova receita**, faça a alteração, informe o motivo e clique em **Enviar para revisão**. A aplicação cria uma branch, grava o arquivo, abre o PR e pede a revisão.
3. **Revise.** Quem revisa abre o PR pelo link, confere a aba **Files changed** e aprova. Alterações em `validar.py`, no workflow e em `docs/` merecem a mesma atenção: também são código que será executado.
4. **Publique.** Com a aprovação e a validação concluídas, faça o merge no GitHub. No site, clique em **Recarregar** para buscar a nova versão.
5. **Investigue.** Para saber quem mudou o quê, quando e por quê, abra o arquivo da receita no GitHub e clique em **History**.

## Se algo der errado

| O que aconteceu | O que fazer |
| --- | --- |
| O site dá erro 404 logo após a publicação. | Aguarde alguns minutos e confira se escolheu `main` e `/docs`. |
| A conexão funcionou, mas a gravação falhou. | Confira se o token cobre o repositório e tem escrita em **Contents** e **Pull requests**. |
| O PR foi aberto sem pedido de revisão. | Atribua quem revisa pelo próprio PR, no GitHub. |
| Houve erro de rede ao enviar. | Antes de repetir, olhe as branches e os PRs do repositório. Um erro no meio do caminho pode deixar uma branch sem PR. |
| A receita mudou enquanto você editava. | Copie o seu rascunho, clique em **Recarregar** e reaplique a mudança. |
| O PR está aprovado, mas o merge continua bloqueado. | Uma alteração posterior descarta a aprovação. Veja também se há conversas abertas ou validação com falha. |
| Você abriu um PR manualmente e ele foi para o repositório original. | Em um fork, o GitHub sugere o repositório de origem como destino. Troque a base para a `main` do seu fork. |

## Rodando no seu computador (opcional)

```bash
git clone https://github.com/seu-usuario/team-cookbook.git
cd team-cookbook
```

Para abrir o site localmente (ele exige HTTPS ou `localhost`):

```bash
python3 -m http.server 8000 --directory docs
```

Depois, acesse `http://localhost:8000`.

Para rodar a mesma validação que o GitHub executa, em um ambiente virtual com Python 3.11 ou superior:

```bash
python -m pip install 'jsonschema[format-nongpl]==4.26.0'
python validar.py
```

O formulário verifica só os campos básicos; o schema completo é aplicado por `validar.py`.

## Limites e segurança

**Token**

- Use tokens curtos e descartáveis, e apenas em ambientes confiáveis.
- Por padrão, o token fica apenas na memória da página.
- Não marque a opção de lembrar o token em um computador ou endereço compartilhado. O `localStorage` não é criptografado, e scripts da mesma origem podem lê-lo, inclusive outros projetos publicados no mesmo domínio do Pages.
- Desconectar apaga a cópia local. Para invalidar o token, revogue-o no GitHub.
- Nunca coloque segredos em arquivos do projeto, no motivo da alteração ou em capturas de tela.

**Gravação direta**

- A aplicação só oferece gravação direta quando o token tem escrita e a `main` não está protegida. Para experimentar esse cenário, use outro repositório de teste.
- Nesse modo a validação roda depois da publicação, e não há desfazer automático.

**Tamanho do exemplo**

- Pensado para poucos arquivos JSON simples na raiz de `receitas/`: até 500 KB por arquivo e menos de 1.000 entradas.
- Não há paginação, edição simultânea em tempo real nem salvamento automático.
- A lista mostra os nomes dos arquivos. O nome é definido pelo título na criação; mudar o título depois mantém o arquivo original.
