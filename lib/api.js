/**
 * The one authenticated HTTP route the sidebar panel calls.
 *
 * It is registered through `ctx.connection.fetch`, so the browser reaches it
 * on the same origin as the page and the Host's existing browser
 * authentication and Host/Origin checks apply before the handler runs. The
 * route is action-based and always answers a JSON envelope, which keeps the
 * panel's failure handling in one place.
 */
import {
  PANEL_OUTPUT_LIMIT,
  SshError,
  clampTimeout,
  close,
  connect,
  listDirectory,
  messageOf,
  probe,
  run,
  withWorkingDirectory,
} from './ssh.js'
import { StoreError, publicServer } from './store.js'
import { deleteSecret, describeSecret, readSecret, writeSecret } from './secrets.js'

/** The exact route the panel posts to; the browser addresses it relative to the page. */
export const API_PATH = '/api/ssh-remote.api'

/** Largest accepted request body; everything this API sends is small. */
const MAX_BODY_BYTES = 256 * 1024

/** How many remote directory entries the panel asks for in one listing. */
const LIST_ENTRY_LIMIT = 500

/**
 * Build the route handler for one plugin activation.
 * @param {{store: import('./store.js').ServerStore, credentials: object|undefined}} deps - activated services.
 * @returns {(request: Request) => Promise<Response>} the fetch handler.
 */
export function createApiHandler(deps) {
  return async (request) => {
    let text
    try {
      text = await request.text()
    } catch {
      return envelope({ ok: false, error: { code: 'UNREADABLE_BODY', message: 'The request body could not be read.' } }, 400)
    }
    if (text.length > MAX_BODY_BYTES) {
      return envelope({ ok: false, error: { code: 'BODY_TOO_LARGE', message: 'The request body is too large.' } }, 413)
    }
    let payload
    try {
      payload = JSON.parse(text)
    } catch {
      return envelope({ ok: false, error: { code: 'INVALID_JSON', message: 'The request body must be JSON.' } }, 400)
    }
    if (payload === null || typeof payload !== 'object' || Array.isArray(payload)) {
      return envelope({ ok: false, error: { code: 'INVALID_JSON', message: 'The request body must be a JSON object.' } }, 400)
    }
    const action = typeof payload.action === 'string' ? payload.action : ''
    try {
      return envelope(await dispatch(deps, action, payload))
    } catch (error) {
      return envelope({ ok: false, error: describeError(error) })
    }
  }
}

/**
 * Run one action.
 * @param {object} deps - activated services.
 * @param {string} action - the requested action name.
 * @param {Record<string, any>} payload - the full request body.
 * @returns {Promise<Record<string, any>>} the success envelope content.
 */
async function dispatch(deps, action, payload) {
  switch (action) {
    case 'list':
      return listAction(deps)
    case 'save':
      return saveAction(deps, payload)
    case 'remove':
      return removeAction(deps, payload)
    case 'test':
      return testAction(deps, payload)
    case 'exec':
      return execAction(deps, payload)
    case 'listDir':
      return listDirAction(deps, payload)
    case 'forgetHostKey':
      return forgetHostKeyAction(deps, payload)
    default:
      throw new StoreError('UNKNOWN_ACTION', `Unknown action "${action}".`)
  }
}

/**
 * Every configured server with the facts the panel shows beside it.
 * @param {object} deps - activated services.
 * @returns {Promise<Record<string, any>>} the listing response.
 */
async function listAction(deps) {
  const servers = await deps.store.list(async (server) => {
    const [secret, fingerprint] = await Promise.all([
      describeSecret(deps.credentials, server.id),
      deps.store.expectedHostKey(server),
    ])
    return {
      hasPassword: secret.hasPassword,
      hasPassphrase: secret.hasPassphrase,
      fingerprint: fingerprint ?? null,
      endpoint: `${server.host}:${server.port}`,
    }
  })
  return { ok: true, servers, credentialStore: deps.credentials !== undefined }
}

/**
 * Create or update one server, and apply any secret change that came with it.
 * @param {object} deps - activated services.
 * @param {Record<string, any>} payload - `{ server, secret?, clearSecret? }`.
 * @returns {Promise<Record<string, any>>} the saved server.
 */
async function saveAction(deps, payload) {
  const input = payload.server
  if (input === null || typeof input !== 'object' || Array.isArray(input)) {
    throw new StoreError('INVALID_INPUT', 'server must be an object.')
  }
  const declaredId = typeof input.id === 'string' && input.id !== '' ? input.id : undefined
  const existing = declaredId === undefined ? undefined : await deps.store.get(declaredId)
  if (declaredId !== undefined && existing === undefined) {
    throw new StoreError('NOT_FOUND', `Server "${declaredId}" no longer exists.`)
  }
  if (payload.secret !== undefined && (payload.secret === null || typeof payload.secret !== 'object' || Array.isArray(payload.secret))) {
    throw new StoreError('INVALID_INPUT', 'secret must be an object when present.')
  }
  const wantsSecret = payload.secret !== undefined && payload.secret !== null
  // Refuse before persisting when a secret cannot be stored: a saved server
  // that silently lost its password would fail at its next connection.
  if (wantsSecret && deps.credentials === undefined) {
    throw new StoreError('CREDENTIAL_STORE_UNAVAILABLE', 'this profile has no credential service, so a password cannot be stored')
  }
  const server = await deps.store.upsert(input)
  let secretFailure
  if (payload.clearSecret === true) {
    try {
      await deleteSecret(deps.credentials, server.id)
    } catch (error) {
      // The server row is already persisted; report the orphaned secret rather
      // than pretending the clear succeeded.
      secretFailure = describeError(error)
    }
  } else if (wantsSecret) {
    const current = await readSecret(deps.credentials, server.id)
    const next = { ...current }
    if (typeof payload.secret.password === 'string' && payload.secret.password !== '') next.password = payload.secret.password
    if (typeof payload.secret.passphrase === 'string' && payload.secret.passphrase !== '') next.passphrase = payload.secret.passphrase
    await writeSecret(deps.credentials, server.id, next)
  }
  const [secret, fingerprint] = await Promise.all([
    describeSecret(deps.credentials, server.id),
    deps.store.expectedHostKey(server),
  ])
  return {
    ok: true,
    ...(secretFailure === undefined ? {} : { secretFailure }),
    server: {
      ...publicServer(server),
      hasPassword: secret.hasPassword,
      hasPassphrase: secret.hasPassphrase,
      fingerprint: fingerprint ?? null,
      endpoint: `${server.host}:${server.port}`,
    },
  }
}

/**
 * Remove one server, its secrets, and the host-key trust recorded for its endpoint.
 * @param {object} deps - activated services.
 * @param {Record<string, any>} payload - `{ id }`.
 * @returns {Promise<Record<string, any>>} the removal response.
 */
async function removeAction(deps, payload) {
  const id = readReference(payload.id, 'id')
  const removed = await deps.store.remove(id)
  if (removed === undefined) throw new StoreError('NOT_FOUND', 'That server no longer exists.')
  let secretFailure
  try {
    await deleteSecret(deps.credentials, removed.id)
  } catch (error) {
    // The server and its host-key trust are gone; only the stored secret may
    // have survived, which the panel reports instead of claiming full success.
    secretFailure = describeError(error)
  }
  return { ok: true, removed: removed.id, ...(secretFailure === undefined ? {} : { secretFailure }) }
}

/**
 * Open one connection, prove it works, and report what answered.
 * @param {object} deps - activated services.
 * @param {Record<string, any>} payload - `{ id }`.
 * @returns {Promise<Record<string, any>>} latency and the remote banner.
 */
async function testAction(deps, payload) {
  const server = await requireServer(deps, payload.id)
  const startedAt = Date.now()
  const banner = await withConnection(deps, server, (client) => probe(client))
  return { ok: true, latencyMs: Date.now() - startedAt, banner, endpoint: `${server.host}:${server.port}` }
}

/**
 * Run one command for the panel's command runner.
 * @param {object} deps - activated services.
 * @param {Record<string, any>} payload - `{ id, command, cwd?, timeoutMs? }`.
 * @returns {Promise<Record<string, any>>} the command result.
 */
async function execAction(deps, payload) {
  const server = await requireServer(deps, payload.id)
  const command = readReference(payload.command, 'command', false)
  const cwd = typeof payload.cwd === 'string' && payload.cwd.trim() !== '' ? payload.cwd.trim() : undefined
  const result = await withConnection(deps, server, (client) => run(
    client,
    withWorkingDirectory(command, cwd),
    { timeoutMs: clampTimeout(payload.timeoutMs), maxBytes: PANEL_OUTPUT_LIMIT },
  ))
  return { ok: true, ...result }
}

/**
 * List one remote directory for the panel's file browser rows.
 * @param {object} deps - activated services.
 * @param {Record<string, any>} payload - `{ id, path? }`.
 * @returns {Promise<Record<string, any>>} the listing.
 */
async function listDirAction(deps, payload) {
  const server = await requireServer(deps, payload.id)
  const remotePath = typeof payload.path === 'string' && payload.path.trim() !== '' ? payload.path.trim() : '.'
  const listing = await withConnection(deps, server, (client) => listDirectory(client, remotePath))
  const truncated = listing.entries.length > LIST_ENTRY_LIMIT
  return {
    ok: true,
    path: listing.path,
    entries: listing.entries.slice(0, LIST_ENTRY_LIMIT),
    truncated,
    truncatedLimit: LIST_ENTRY_LIMIT,
  }
}

/**
 * Forget the trusted host key of one server's endpoint.
 * @param {object} deps - activated services.
 * @param {Record<string, any>} payload - `{ id }`.
 * @returns {Promise<Record<string, any>>} the response.
 */
async function forgetHostKeyAction(deps, payload) {
  const server = await requireServer(deps, payload.id)
  await deps.store.forgetHostKey(server)
  return { ok: true, endpoint: `${server.host}:${server.port}` }
}

/**
 * Resolve one server from a request field.
 * @param {object} deps - activated services.
 * @param {unknown} reference - the id or name sent by the panel.
 * @returns {Promise<object>} the stored server.
 */
async function requireServer(deps, reference) {
  const value = readReference(reference, 'id')
  const server = await deps.store.get(value)
  if (server === undefined) throw new StoreError('NOT_FOUND', `Server "${value}" does not exist.`)
  return server
}

/**
 * Run one operation on a fresh connection, recording a first-seen host key.
 * @param {object} deps - activated services.
 * @param {object} server - the stored server.
 * @param {(client: object) => Promise<any>} operation - the work to run.
 * @returns {Promise<any>} the operation's result.
 */
async function withConnection(deps, server, operation) {
  const secret = await readSecret(deps.credentials, server.id)
  const expectedHostKey = await deps.store.expectedHostKey(server)
  const session = await connect(server, secret, { expectedHostKey })
  try {
    if (session.observed && typeof session.hostKey === 'string') {
      try {
        await deps.store.rememberHostKey(server, session.hostKey)
      } catch {
        // Best effort; the next connection simply asks again.
      }
    }
    return await operation(session.client)
  } finally {
    close(session.client)
  }
}

/**
 * Read one required request field.
 * @param {unknown} value - the raw field.
 * @param {string} field - the field name.
 * @param {boolean} [trim] - whether leading and trailing space is removed (default true).
 * @returns {string} the value.
 */
function readReference(value, field, trim = true) {
  if (typeof value !== 'string') throw new StoreError('INVALID_INPUT', `${field} must be a string.`)
  const normalized = trim ? value.trim() : value
  if (normalized === '') throw new StoreError('INVALID_INPUT', `${field} is required.`)
  return normalized
}

/**
 * Normalize one failure for the panel.
 * @param {unknown} error - any thrown value.
 * @returns {{code: string, message: string}} the error envelope.
 */
function describeError(error) {
  if (error instanceof StoreError || error instanceof SshError) {
    return { code: error.code, message: error.message, ...(error.details === undefined ? {} : { details: error.details }) }
  }
  if (error !== null && typeof error === 'object' && typeof error.code === 'string' && typeof error.message === 'string') {
    return { code: error.code, message: error.message }
  }
  return { code: 'INTERNAL', message: messageOf(error) }
}

/**
 * Wrap one envelope in a JSON response.
 * @param {Record<string, any>} body - the response body.
 * @param {number} [status] - HTTP status, default 200.
 * @returns {Response} the response.
 */
function envelope(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
    },
  })
}
