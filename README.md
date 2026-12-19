# TeamCookBook · Passo 7

Exemplo didático para um pequeno repositório no GitHub.com, com branch principal main. Use dados fictícios. Um site público e um repositório público expõem o conteúdo a qualquer pessoa.

## Instalação

1. Extraia o ZIP. Copie **o conteúdo** da pasta team-cookbook para a raiz do projeto. Preserve a pasta oculta .github (no Finder, Command + Shift + ponto). Substitua o docs/index.html da demonstração e inclua docs/app.js. Guarde uma cópia das suas alterações anteriores. Se a main estiver protegida, use uma branch de instalação e um PR. Cadastre o workflow com uma conta autorizada pela interface do GitHub ou pelo Git, sem usar o token da aplicação.
2. Confira se .github/workflows/validar-receitas.yml está no repositório e se o Actions está habilitado. Verifique a execução em Actions após o primeiro push na main. Também é possível executar manualmente o workflow Validar receitas.
3. No GitHub, em Settings → Pages, publique a partir de main e /docs. O site requer HTTPS ou localhost. Para testar localmente, rode python3 -m http.server 8000 --directory docs e abra http://localhost:8000.
4. Em Settings → Branches, proteja main com PR obrigatório, uma aprovação de outro membro com escrita, descarte de aprovações antigas, resolução de conversas e verificação obrigatória “Validar receitas JSON”. Selecione a verificação depois da primeira execução. Aplique também a administradores, sem exceções. Valide a regra no GitHub. Revisores precisam conferir alterações ao próprio validador, workflow e site, que também são código executável.
5. Conceda escrita aos integrantes que farão propostas. Use de preferência uma organização com ambos como membros ou o próprio repositório para o primeiro teste. Um PAT granular pode não funcionar para um colaborador externo. Limite ao repositório e a Contents e Pull requests com leitura e escrita. Não dê acesso para alterar workflows ao token do formulário.
6. Abra o site, preencha proprietário (login da conta ou organização, sem URL), repositório, token e login opcional do revisor sem @. Teste a conexão. O teste lê a identidade e os dados. Só uma gravação confirma as permissões efetivas do token. Repositórios públicos aceitam consulta anônima.
7. Edite uma receita ou crie uma nova, informe o motivo e envie. Abra o PR pelo link. Se o pedido ao revisor falhar, atribua-o pelo GitHub. Se houver erro de rede antes da confirmação, consulte branches e PRs antes de repetir. Um erro parcial pode deixar uma branch sem PR.
8. Após revisão, verificações e merge no GitHub, clique em Recarregar. Se a versão mudou durante a edição, copie o rascunho antes de recarregar e reaplique a mudança. A lista usa os nomes dos arquivos. Para consultar o histórico abra o arquivo no GitHub e clique em History.

## Limites e segurança

- A gravação direta só é oferecida quando a API indica escrita e uma main desprotegida. Use outro repositório de teste para esse cenário. O workflow de push detecta erros depois de publicados. Não há rollback automático.
- O token fica em memória por padrão. Não marque a opção de lembrar em uma origem compartilhada. O localStorage não é criptografado pela aplicação e scripts da mesma origem podem acessá-lo, inclusive outros projetos sob o mesmo domínio do Pages. Use tokens curtos e descartáveis apenas em ambientes confiáveis. Desconectar limpa a cópia local. Revogue no GitHub para invalidar. Nunca inclua segredos em arquivos do projeto, no motivo ou em capturas de tela.
- O exemplo pressupõe poucos arquivos JSON simples na raiz de receitas (até 500 KB por arquivo, menos de 1.000 entradas). Sem paginação, edição simultânea em tempo real ou salvamento automático. O nome inicial vem do título. Alterar o título mantém o arquivo original.
- O formulário verifica campos básicos. O workflow executa o schema completo. Em um ambiente virtual com Python 3.11 ou superior, instale com python -m pip install 'jsonschema[format-nongpl]==4.26.0' e rode python validar.py na raiz.
