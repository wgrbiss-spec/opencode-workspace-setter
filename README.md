# opencode-workspace-setter — definir o workspace do OpenCode

Plugin do OpenCode que define a **Location (workspace) da sessão atual** de dois jeitos:

1. **Pill no composer (Desktop)** — um campo clicável logo acima do composer (como os seletores de agente/modelo) mostrando o nome da pasta atual. Ao clicar, abre o **seletor nativo de pastas do sistema**; você navega até a pasta, confirma, e a sessão é movida para lá.
2. **Comando `/set-workspace [diretorio]`** — move a sessão invocante para o argumento informado ou para o diretório configurado (vale também no terminal/TUI).

Não existe campo `workspace` persistente no `opencode.jsonc`: a Location de uma sessão é o diretório onde ela foi aberta. Este plugin move a sessão via `ctx.session.move`.

## Como funciona

- A parte GUI (`dist/gui-experimental.cjs`, formato legado carregado pelo Desktop 2.5.1) registra a pill via `ctx.add(ComposerPill, ...)`; ao clicar, chama `ctx.desktop.pick({ directory: true })` (diálogo nativo do sistema) e envia a pasta escolhida para o RPC `moveSession` do servidor.
- A parte de servidor (`index.js` + `rpc.js`) valida se o caminho é um diretório existente, expande `~/` e resolve relativos contra a Location do plugin, e então chama `ctx.session.move({ sessionID, directory })`.

## Instalação local

Registre a pasta do projeto no `opencode.jsonc`:

```jsonc
{
  "plugins": [
    {
      "package": "~/002/opencode_WORKSPACE/opencode-workspace-setter-v0.1.0",
      "options": { "directory": "~/002/opencode_WORKSPACE" }
    }
  ]
}
```

No Desktop, a pill aparece acima do composer nas sessões assim que o plugin é carregado (Settings > Extensions > Plugins mostra o plugin; se necessário, use **Recarregar** ali ou reabra o app).

Na sessão desejada:

```text
/set-workspace                              move para o diretório configurado (fallback via comando)
/set-workspace ~/002/opencode_WORKSPACE     move para o diretório informado
```

## Opções (`ctx.options`)

- `directory` — workspace padrão do comando (alias: `workspace`). Padrão: `~/002/opencode_WORKSPACE`

## Limitações

- Move apenas a sessão em uso — não altera o diretório do processo do servidor nem sessões futuras abertas de outro diretório. Para novas sessões já na pasta certa, inicie o OpenCode a partir dela (`cd <pasta> && opencode` ou `opencode <pasta>`).
- A pill atua sobre a sessão exibida no composer; em rascunho de nova sessão (ainda sem sessão no servidor), a troca via RPC pode falhar — nesse caso use o fluxo normal de nova sessão na pasta desejada.
- A parte GUI usa o bundle legado `gui-experimental` (o formato `plugin.toml`/contract 1.22+ foi ignorado pelo Desktop 2.5.1 — sem chave de interface em Settings > Extensions) e só roda no Desktop; o comando `/set-workspace` funciona em qualquer cliente.
- O diretório de destino precisa existir (validado no servidor antes do `session.move`).
