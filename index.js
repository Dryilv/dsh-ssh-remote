/**
 * Host half of the Remote servers (SSH) plugin.
 *
 * It owns the configured host list, the SSH engine the agent tools call, and
 * the authenticated route the sidebar panel uses. The browser half
 * (`client.js`) renders the panel: the sidebar entry and the page beside it.
 *
 * Data lives in this package's `data/` directory (override with the row's
 * `dataDir` config); secrets live in the Host credential store, never in that
 * directory.
 */
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { API_PATH, createApiHandler } from './lib/api.js'
import { ServerStore, resolveDataDir } from './lib/store.js'
import { createTools } from './lib/tools.js'

/** The loader id and the sidebar/main panel id share this name. */
export const name = 'ssh-remote'

/** Host services this plugin cannot work without. */
export const inject = ['tools', 'connection']

/** This package's directory, resolved from this module rather than the cwd. */
const PACKAGE_DIR = path.dirname(fileURLToPath(import.meta.url))

/**
 * Register the agent tools and the panel's HTTP route.
 * @param {object} ctx - the host plugin context.
 * @param {{dataDir?: string}} [config] - the row's configuration.
 * @returns {void}
 */
export function apply(ctx, config = {}) {
  const store = new ServerStore(resolveDataDir(PACKAGE_DIR, config?.dataDir))
  // The credential service is optional and may activate after this row, so it
  // is read at each use instead of captured once at activation.
  const deps = {
    store,
    get credentials() {
      return ctx.get('credentials')
    },
  }

  for (const tool of createTools(deps)) {
    ctx.effect(() => ctx.tools.register(tool), `ssh-remote: tool ${tool.name}`)
  }

  const handler = createApiHandler(deps)
  ctx.effect(() => ctx.connection.fetch.register({
    path: API_PATH,
    methods: ['POST'],
    requestBody: 'buffered',
    fetch: handler,
  }), 'ssh-remote: panel api route')
}
