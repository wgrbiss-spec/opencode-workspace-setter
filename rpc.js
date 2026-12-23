import { Rpc } from '@opencode/plugin/rpc'

/**
 * Contrato RPC usado pela parte GUI (pill no composer) para trocar o
 * workspace da sessao: valida o diretorio no servidor e move a sessao.
 */
export const WorkspaceSetter = Rpc.define({
  id: 'opencode-workspace-setter',
  methods: {
    moveSession: {
      input: {
        type: 'object',
        properties: {
          sessionID: { type: 'string' },
          directory: { type: 'string' },
        },
        required: ['sessionID', 'directory'],
        additionalProperties: false,
      },
      output: {
        type: 'object',
        properties: {
          directory: { type: 'string' },
        },
        required: ['directory'],
        additionalProperties: false,
      },
      errors: {
        invalid_directory: {
          type: 'object',
          properties: {
            directory: { type: 'string' },
          },
          required: ['directory'],
          additionalProperties: false,
        },
      },
    },
  },
  events: {},
})
