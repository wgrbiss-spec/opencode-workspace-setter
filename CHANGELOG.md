# CHANGELOG

## 2026-12-23 (publicação no GitHub)

- **Decisão/alteração:** repositório público criado no GitHub como `wgrbiss-spec/opencode-workspace-setter` e branch `main` enviada (`push` com credencial apenas na requisição, sem token gravado no remote). Conteúdo remoto conferido via API (arquivos da raiz, incluindo `dist/`). Cópia local de backup em zip gerada antes da publicação, na raiz do workspace. Esta entrada registra a publicação; nenhum código alterado.
- **Motivo:** pedido do usuário, após o preparo (anonimização, LICENSE, commit inicial) e a geração do zip de backup.
- **Arquivos afetados:** `opencode-workspace-setter-v0.1.0/CHANGELOG.md` (esta entrada); repositório remoto `wgrbiss-spec/opencode-workspace-setter` (branch `main`).
- **Limitações:** credencial usada na publicação foi exposta na conversa e deve ser revogada/rotacionada pelo usuário; pushes futuros exigem nova autenticação (`gh`, token novo ou SSH).

## 2026-12-23 (preparo para publicação no GitHub: caminhos anonimizados, LICENSE, commit inicial)

- **Decisão/alteração:** preparo da pasta para publicação, no mesmo padrão do `opencode-go-guard`: (1) caminhos absolutos com o nome do usuário removidos — `README.md` passou a usar `~/002/opencode_WORKSPACE/opencode-workspace-setter-v0.1.0` e a menção histórica neste CHANGELOG passou a `~/002/opencode_WORKSPACE`; (2) criado `LICENSE` (texto MIT correspondente ao `package.json`); (3) commit inicial na branch `main` (a pasta já estava com `git init` e arquivos no stage; identidade do commit via `-c` pontual com a conta GitHub do usuário, sem `user.name`/`user.email` locais). Posição da pill no composer mantida (linha das pills acima do composer, recomendada na análise de UX registrada na conversa).
- **Motivo:** pedido do usuário para deixar o plugin pronto para publicação no GitHub, sem dados privados.
- **Arquivos afetados:** `opencode-workspace-setter-v0.1.0/README.md`, `opencode-workspace-setter-v0.1.0/CHANGELOG.md` (esta entrada e anonimização), `opencode-workspace-setter-v0.1.0/LICENSE` (criado); commit inicial com todos os arquivos versionados da pasta (exceto `node_modules/`, ignorado).
- **Limitações:** criação do repositório remoto e push pendentes (sem token/`gh` nesta etapa — não reutilizado o token anterior, já orientado a revogar); linha de copyright da `LICENSE` usa “The opencode-workspace-setter contributors” como placeholder, ajustável ao nome desejado.

## 2026-12-23 (GUI refeita no formato legado do Desktop 2.5.1)

- **Decisão/alteração:** a parte GUI em `gui/plugin.toml` (contract 1.22, nova API) **não apareceu** no Desktop 2.5.1 do usuário — na tela Settings > Extensions > Plugins o plugin aparecia sem a chave de interface desktop que os plugins com GUI funcional (`opencode-balance`, `voz-pt`, `tray-opencode`) têm. Causa: esta versão do Desktop carrega o formato legado (`./dist/gui-experimental.cjs` via `@opencode/plugin/gui`), não o `plugin.toml` do contract novo. Substituída a GUI pelo bundle legado manual `dist/gui-experimental.cjs` (mesmo padrão do `opencode-balance` instalado): `Plugin.define({ setup })` registra a pill com `ctx.add(ComposerPill, { show })` mostrando a pasta atual (`input.session.directory`); o clique abre o seletor nativo (`ctx.desktop.pick({ directory: true })`) e chama o mesmo RPC `moveSession` via `ctx.client.rpc(...)`, com `ctx.toast.show` de sucesso/erro. Removida a pasta `gui/` (toml/init.js) e atualizado o export `./gui-experimental` no `package.json`. Servidor/comando inalterados.
- **Motivo:** nenhum botão apareceu para o usuário após registrar o plugin e reabrir o app; o screenshot de Settings > Extensions evidenciou a GUI não carregada (sem toggle).
- **Arquivos afetados:** `opencode-workspace-setter-v0.1.0/dist/gui-experimental.cjs` (criado), `opencode-workspace-setter-v0.1.0/gui/` (removida), `opencode-workspace-setter-v0.1.0/package.json` (export/files), `opencode-workspace-setter-v0.1.0/index.js` (comentário do cabeçalho), `opencode-workspace-setter-v0.1.0/README.md` (fluxo GUI), `opencode-workspace-setter-v0.1.0/CHANGELOG.md` (esta entrada).
- **Limitações:** bundle legado escrito à mão (sem etapa de build); validação local é de sintaxe e de comportamento com `ctx`/`require` simulados — a confirmação visual (toggle em Extensions e pill no composer) depende de o usuário recarregar o plugin (Recarregar em Settings > Extensions > Plugins ou reabrir o app).

## 2026-12-23 (parte GUI: pill no composer + seletor nativo de pastas via RPC)

- **Decisão/alteração:** iniciada a parte GUI pedida pelo usuário (campo clicável para escolher a pasta do workspace, como os seletores de agente/modelo). Nova parte GUI experimental em `gui/plugin.toml` (contract 1.22, capability `server-rpc`) e `gui/init.js` (CommonJS): `AddComposerPill` mostra o nome da pasta atual da sessão (`props.directory`); ao clicar, abre o seletor nativo de pastas (`Workspace.PickDirectoryAsync`) e chama o RPC `moveSession` via `Server.RpcAsync`, com Toast de sucesso/erro. Novo contrato `rpc.js` (`Rpc.define` id `opencode-workspace-setter`): método `moveSession` valida sessão/diretório, expande `~/`/relativos, exige diretório existente (`invalid_directory` tipado) e chama `ctx.session.move`. Servidor registra o RPC em `setup` quando `ctx.rpc.register` está disponível, mantém o comando `/set-workspace` existente e descarta os registros no unload. `package.json` ganhou os exports `./rpc` e `./gui-experimental` e `files` com `rpc.js`/`gui`. APIs conferidas na referência oficial do plugin GUI (contract 1.23) e nos tipos instalados (`ctx.rpc` no contexto Promise).
- **Motivo:** pedido do usuário para escolher a pasta do workspace por um campo clicável no composer, com janelinha/seletor de pastas, em vez de depender de edição de config.
- **Arquivos afetados:** `opencode-workspace-setter-v0.1.0/gui/plugin.toml` (criado), `opencode-workspace-setter-v0.1.0/gui/init.js` (criado), `opencode-workspace-setter-v0.1.0/rpc.js` (criado), `opencode-workspace-setter-v0.1.0/index.js` (registro do RPC + validação), `opencode-workspace-setter-v0.1.0/package.json` (exports/files), `opencode-workspace-setter-v0.1.0/README.md` (reescrito: pill, fluxo GUI e limitações), `opencode-workspace-setter-v0.1.0/CHANGELOG.md` (esta entrada).
- **Limitações:** (1) GUI experimental (`gui-experimental`) — só Desktop; em rascunho de nova sessão a troca via RPC pode falhar por não haver sessão no servidor ainda; (2) plugin ainda não registrado no config global nem testado visualmente no Desktop nesta etapa — validação feita foi de sintaxe/contrato e do RPC com `ctx` simulado; (3) primeiro carregamento no Desktop pede aprovação das capabilities (`server-rpc`).

## 2026-12-23 (versão no nome da pasta: opencode-workspace-setter-v0.1.0)

- **Decisão/alteração:** pasta do projeto renomeada de `opencode-workspace-setter/` para `opencode-workspace-setter-v0.1.0/` (versão 0.1.0 do `package.json` no nome da pasta), via `mv` no workspace — o repositório Git (`.git/`, branch `main`, arquivos no stage, sem commit) foi junto. Ajustado o caminho de exemplo no `README.md`. Nome do pacote (`package.json`), `id` do plugin e lógica inalterados.
- **Motivo:** pedido do usuário para colocar a versão no nome da pasta.
- **Arquivos afetados:** `opencode-workspace-setter-v0.1.0/` (pasta renomeada, incluindo `.git/`), `opencode-workspace-setter-v0.1.0/README.md`, `opencode-workspace-setter-v0.1.0/CHANGELOG.md` (esta entrada).

## 2026-12-23 (versionamento iniciado: repositório Git criado, sem commit)

- **Decisão/alteração:** iniciado o versionamento da pasta com `git init` e arquivos adicionados ao stage (`git add -A`, respeitando o `.gitignore` com `node_modules/`). Nenhum commit criado nesta etapa — o usuário definiu "ainda não vamos comitar" (a máquina também não tem `user.name`/`user.email` configurados). Nenhum código alterado.
- **Motivo:** pedido do usuário para versionar a pasta do plugin, com commit adiado por decisão dele.
- **Arquivos afetados:** `opencode-workspace-setter/.git/` (criado pelo `git init`), arquivos do projeto no stage (`index.js`, `package.json`, `package-lock.json`, `README.md`, `CHANGELOG.md`, `.gitignore`), `opencode-workspace-setter/CHANGELOG.md` (esta entrada).
- **Limitações:** sem commit, o versionamento só vale localmente até o primeiro commit; `node_modules/` permanece fora do repositório pelo `.gitignore`.

## 2026-12-23 (renomeação para opencode-workspace-setter)

- **Decisão/alteração:** pasta, pacote e plugin renomeados de `novo-plugin` para `opencode-workspace-setter` (nome escolhido pelo usuário a partir de lista de sugestões): pasta movida para `002/opencode_WORKSPACE/opencode-workspace-setter/` via `mv`, `name` do `package.json`, `id` do `Plugin.define` e prefixos de log `[opencode-workspace-setter]` no `index.js`, título e caminho de exemplo no `README.md`. Entradas anteriores deste CHANGELOG mantêm as referências históricas a `novo-plugin`. Nenhuma lógica alterada.
- **Motivo:** pedido do usuário com o nome escolhido para o plugin.
- **Arquivos afetados:** `opencode-workspace-setter/` (pasta renomeada), `opencode-workspace-setter/index.js`, `opencode-workspace-setter/package.json`, `opencode-workspace-setter/README.md`, `opencode-workspace-setter/CHANGELOG.md` (esta entrada); `package-lock.json` regenerado no `npm install` de verificação, já com o nome novo na raiz do lock.

## 2026-12-23 (criação do plugin: definir o workspace da sessão)

- **Decisão/alteração:** criado o plugin do servidor em `novo-plugin/` para definir o workspace (Location) da sessão atual do OpenCode. Como não existe campo `workspace` persistente no `opencode.jsonc`, o plugin usa a API documentada `ctx.session.move({ sessionID, directory })` (tipo `SessionMoveInput` conferido no cliente instalado): registra o comando `/set-workspace [diretorio]` via `ctx.command.transform`, que move a sessão invocante para o argumento informado ou para a opção `directory`/`workspace` (padrão `~/002/opencode_WORKSPACE`); expansão de `~/` e resolução de relativos contra `ctx.location.directory`. Inclui `package.json` (nome `novo-plugin`, v0.1.0, dependência `@opencode/plugin`), `README.md` e `.gitignore`. Plugin **não** registrado no config global nesta etapa e sem `node_modules` commitado na pasta (dependência via `package-lock` gerado no teste, se aplicável).
- **Motivo:** pedido do usuário definindo a finalidade do novo plugin ("plugin para setar o workspace do opencode"), após a criação da pasta placeholder.
- **Arquivos afetados:** `novo-plugin/index.js` (criado), `novo-plugin/package.json` (criado), `novo-plugin/package-lock.json` (gerado pelo `npm install` do teste), `novo-plugin/README.md` (criado), `novo-plugin/.gitignore` (criado), `novo-plugin/CHANGELOG.md` (esta entrada); `node_modules/` gerado localmente pelo teste e ignorado pelo `.gitignore`.
- **Limitações:** (1) move apenas a sessão que invoca o comando — não altera o cwd do processo do servidor nem sessões futuras abertas de outro diretório; (2) diretório de destino precisa existir (validação do `session.move`); (3) registro no `opencode.jsonc` e teste ponta a ponta com o serviço real ficam para a etapa de instalação, não executados aqui.

## 2026-12-23 (criação da pasta do novo plugin)

- **Decisão/alteração:** criada a pasta `novo-plugin/` no workspace `~/002/opencode_WORKSPACE`, separada do projeto `opencode-go-guard/`, como placeholder para um plugin diferente a ser criado posteriormente. Nenhum código de plugin criado nesta etapa (sem `index.js`/`package.json` ainda) e nenhuma configuração do OpenCode alterada.
- **Motivo:** pedido do usuário para já deixar a pasta do novo plugin no workspace, deixando a criação do plugin para etapa posterior.
- **Arquivos afetados:** `002/opencode_WORKSPACE/novo-plugin/` (pasta criada), `002/opencode_WORKSPACE/novo-plugin/CHANGELOG.md` (criado, esta entrada).
- **Limitações:** nome `novo-plugin` é placeholder escolhido para a pasta; a estrutura de plugin (`index.js`, `package.json`) será definida na etapa de criação do plugin, quando nome/ID e escopo forem decididos.
