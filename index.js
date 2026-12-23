/**
 * opencode-workspace-setter — define o workspace (Location)
 * da sessao atual do OpenCode.
 *
 * Contexto: nao existe campo `workspace` persistente no opencode.jsonc;
 * a Location de uma sessao e o diretorio onde ela foi aberta. Este plugin
 * expoe o comando `/set-workspace [diretorio]` que move a sessao que o
 * invocou para o diretorio configurado (opcao `directory`/`workspace`) ou
 * para o argumento informado, via ctx.session.move. A parte GUI
 * (dist/gui-experimental.cjs, bundle legado do Desktop 2.5.1) adiciona
 * uma pill no composer: ao clicar, abre o seletor nativo de pastas do
 * sistema e chama o RPC `moveSession` abaixo, que valida o diretorio e
 * move a sessao da pill.
 *
 * Opcoes (ctx.options, todas opcionais):
 * - directory: workspace padrao (aceita `~/...` e caminho relativo a
 *   Location do plugin). Alias: `workspace`.
 *   Padrao: ~/002/opencode_WORKSPACE
 *
 * Limitacao: move apenas a sessao que invoca o comando. Nao altera o
 * diretorio do processo do servidor nem sessoes futuras abertas de outro
 * diretorio — para isso, inicie o OpenCode a partir da pasta desejada.
 */
import { Plugin } from '@opencode/plugin'
import { stat } from 'node:fs/promises'
import { homedir } from 'node:os'
import { resolve } from 'node:path'
import { WorkspaceSetter } from './rpc.js'

const DEFAULT_DIRECTORY = '~/002/opencode_WORKSPACE'

/** Expande `~/` e resolve caminho relativo contra a Location do plugin. */
function resolveWorkspace(input, baseDirectory) {
  const raw = String(input ?? '').trim()
  const expanded = raw === '~' ? homedir() : raw.startsWith('~/') ? raw.replace(/^~(?=\/)/, homedir()) : raw
  return resolve(baseDirectory || process.cwd(), expanded)
}

export default Plugin.define({
  id: 'opencode-workspace-setter',
  async setup(ctx) {
    const options = ctx.options ?? {}
    const baseDirectory = ctx.location?.directory
    const configured = options.directory ?? options.workspace ?? DEFAULT_DIRECTORY
    const registrations = []

    if (typeof ctx.command?.transform !== 'function' || typeof ctx.session?.move !== 'function') {
      console.log('[opencode-workspace-setter] set-workspace indisponivel: ctx.command.transform/ctx.session.move ausentes neste host')
      return async () => {}
    }

    let target
    try {
      target = resolveWorkspace(configured, baseDirectory)
    } catch {
      target = resolveWorkspace(DEFAULT_DIRECTORY, baseDirectory)
    }

    if (typeof ctx.rpc?.register === 'function') {
      registrations.push(
        await ctx.rpc.register(WorkspaceSetter, {
          moveSession: async (input, rpcCtx) => {
            const raw = String(input?.directory ?? '').trim()
            if (!raw) return rpcCtx.error('invalid_directory', 'Diretorio vazio', { directory: raw })
            const directory = resolveWorkspace(raw, baseDirectory)
            let info
            try {
              info = await stat(directory)
            } catch {
              return rpcCtx.error('invalid_directory', 'Diretorio nao encontrado', { directory })
            }
            if (!info.isDirectory()) {
              return rpcCtx.error('invalid_directory', 'Caminho nao e um diretorio', { directory })
            }
            await ctx.session.move({ sessionID: input.sessionID, directory })
            console.log(`[opencode-workspace-setter] gui: sessao ${String(input.sessionID).slice(0, 14)}... movida para ${directory}`)
            return { directory }
          },
        }),
      )
    }

    registrations.push(
      await ctx.command.transform((editor) => {
        editor.add({
          name: 'set-workspace',
          description: `Move esta sessao para o workspace configurado (${target}). Uso: /set-workspace [diretorio]`,
          execute: async ({ sessionID, prompt }) => {
            const argument = typeof prompt?.text === 'string' ? prompt.text.trim() : ''
            const directory = resolveWorkspace(argument || target, baseDirectory)
            await ctx.session.move({ sessionID, directory })
            console.log(`[opencode-workspace-setter] sessao ${String(sessionID).slice(0, 14)}... movida para o workspace ${directory}`)
          },
        })
      }),
    )

    console.log(`[opencode-workspace-setter] comando /set-workspace registrado (workspace padrao: ${target})`)

    return async () => {
      for (const registration of registrations) {
        try {
          await registration?.dispose?.()
        } catch {
          // unload nao deve falhar por um registro ja descartado
        }
      }
    }
  },
})
