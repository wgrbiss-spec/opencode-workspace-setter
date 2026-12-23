"use strict";
Object.defineProperties(exports, { __esModule: { value: true } });

const gui = require("@opencode/plugin/gui");
const { Rpc } = require("@opencode/plugin/rpc");

// Espelho de `../rpc.js` (o bundle da GUI nao importa arquivos do pacote).
const WorkspaceSetter = Rpc.define({
  id: "opencode-workspace-setter",
  methods: {
    moveSession: {
      input: {
        type: "object",
        properties: {
          sessionID: { type: "string" },
          directory: { type: "string" },
        },
        required: ["sessionID", "directory"],
        additionalProperties: false,
      },
      output: {
        type: "object",
        properties: {
          directory: { type: "string" },
        },
        required: ["directory"],
        additionalProperties: false,
      },
      errors: {
        invalid_directory: {
          type: "object",
          properties: {
            directory: { type: "string" },
          },
          required: ["directory"],
          additionalProperties: false,
        },
      },
    },
  },
  events: {},
});

function baseName(p) {
  if (!p) return "Workspace";
  const parts = String(p).replace(/[\\/]+$/, "").split(/[\\/]/);
  return parts[parts.length - 1] || String(p);
}

function setup(ctx) {
  if (typeof ctx?.add !== "function" || !gui.ComposerPill) return;

  ctx.add(gui.ComposerPill, {
    id: "workspace",
    order: 10,
    show: (input) => {
      const directory = input.session.directory;
      const sessionID = input.session.id;
      return {
        label: baseName(directory),
        title: directory
          ? "Workspace: " + directory + " — clique para trocar a pasta"
          : "Workspace — clique para escolher a pasta",
        run: () => {
          void (async () => {
            try {
              const picked = (await ctx.desktop?.pick({ directory: true, title: "Escolher a pasta do workspace" })) ?? [];
              const folder = picked[0];
              if (!folder) return;
              await ctx.client.rpc(WorkspaceSetter).moveSession({ sessionID, directory: folder });
              ctx.toast.show({ title: "Workspace alterado", description: folder, variant: "success" });
            } catch (err) {
              ctx.toast.show({
                title: "Não foi possível trocar o workspace",
                description: String((err && err.message) || err),
                variant: "error",
              });
            }
          })();
        },
      };
    },
  });
}

exports.default = gui.Plugin.define({ setup });
