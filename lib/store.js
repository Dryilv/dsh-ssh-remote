/**
 * Durable state for the Remote servers plugin: the configured hosts and the
 * host keys this machine has already trusted.
 *
 * The files live in the plugin's own `data/` directory so they follow the
 * installation and never land in a user's `cordis.patch.yml`. Secrets never
 * appear here; passwords and key passphrases live in the Host credential
 * store (see `secrets.js`).
 */
import { randomBytes } from 'node:crypto'
import fsp from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'

const DATA_VERSION = 1
const NAME_LIMIT = 80
const HOST_LIMIT = 255
const USER_LIMIT = 128
const PATH_LIMIT = 1024

/** A validation or storage failure whose `code` the panel can act on. */
export class StoreError extends Error {
  constructor(code, message) {
    super(message)
    this.name = 'StoreError'
    this.code = code
  }
}

/**
 * Resolve the directory holding `servers.json` and `known-hosts.json`.
 * @param {string} packageDir - the plugin package directory.
 * @param {unknown} configured - an optional `dataDir` from the plugin row config.
 * @returns {string} absolute data directory.
 */
export function resolveDataDir(packageDir, configured) {
  if (typeof configured === 'string' && configured.trim() !== '') return path.resolve(expandHome(configured.trim()))
  return path.join(packageDir, 'data')
}

/**
 * Expand a leading `~`, `~/`, or `~\` against the operating-system home.
 * @param {string} value - a user-entered path.
 * @returns {string} the path with the home directory substituted.
 */
export function expandHome(value) {
  if (value === '~') return os.homedir()
  if (value.startsWith('~/') || value.startsWith('~\\')) return path.join(os.homedir(), value.slice(2))
  return value
}

/**
 * The model- and browser-facing view of one configured server. It never
 * carries a password or passphrase.
 * @param {object} server - the stored server record.
 * @returns {object} a detached public record.
 */
export function publicServer(server) {
  return {
    id: server.id,
    name: server.name,
    host: server.host,
    port: server.port,
    username: server.username,
    auth: server.auth,
    keyPath: server.auth === 'key' ? server.keyPath : undefined,
    createdAt: server.createdAt,
    updatedAt: server.updatedAt,
  }
}

/**
 * The identity a host key is remembered for: the same host on a different
 * port is a different endpoint and legitimately has a different key.
 * @param {{host: string, port: number}} server - a stored or candidate server.
 * @returns {string} endpoint identity.
 */
export function endpointOf(server) {
  return `${server.host.toLowerCase()}:${server.port}`
}

/**
 * Validate one server input and merge it over the existing record.
 * @param {unknown} input - the untrusted `server` payload.
 * @param {object|undefined} existing - the record being updated, when any.
 * @param {object[]} others - every other stored server, for the name check.
 * @returns {object} the normalized record.
 */
export function normalizeServerInput(input, existing, others) {
  if (input === null || typeof input !== 'object' || Array.isArray(input)) {
    throw new StoreError('INVALID_INPUT', 'server must be an object')
  }
  const value = /** @type {Record<string, unknown>} */ (input)

  const host = readText(value.host, 'host', HOST_LIMIT, true)
  if (/[\s/\\]/.test(host)) throw new StoreError('INVALID_INPUT', 'host must not contain spaces or slashes')

  const username = readText(value.username, 'username', USER_LIMIT, true)
  if (/[\s@]/.test(username)) throw new StoreError('INVALID_INPUT', 'username must not contain spaces or "@"')

  const rawPort = value.port === undefined || value.port === null || value.port === '' ? 22 : Number(value.port)
  if (!Number.isInteger(rawPort) || rawPort < 1 || rawPort > 65535) {
    throw new StoreError('INVALID_INPUT', 'port must be an integer between 1 and 65535')
  }

  const auth = value.auth === 'password' ? 'password' : value.auth === 'key' ? 'key'
    : value.keyPath === undefined || value.keyPath === null || value.keyPath === '' ? 'password' : 'key'

  let keyPath
  if (auth === 'key') {
    keyPath = expandHome(readText(value.keyPath, 'keyPath', PATH_LIMIT, true))
  }

  const fallbackName = `${username}@${host}`
  const name = readText(value.name, 'name', NAME_LIMIT, false) || fallbackName
  const clash = (others ?? []).find((other) => other.id !== existing?.id && other.name.toLowerCase() === name.toLowerCase())
  if (clash) throw new StoreError('NAME_TAKEN', `another server is already named "${clash.name}"`)

  const now = new Date().toISOString()
  return {
    id: existing?.id ?? `srv-${randomBytes(6).toString('hex')}`,
    name,
    host,
    port: rawPort,
    username,
    auth,
    ...(auth === 'key' ? { keyPath } : {}),
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  }
}

/**
 * One store instance owns the two JSON files of one plugin activation.
 */
export class ServerStore {
  /** @param {string} dataDir - directory holding the JSON files. */
  constructor(dataDir) {
    this.dataDir = dataDir
    this.serversFile = path.join(dataDir, 'servers.json')
    this.hostsFile = path.join(dataDir, 'known-hosts.json')
    /** @type {object[] | undefined} */
    this.servers = undefined
    /** @type {Record<string, string> | undefined} */
    this.hosts = undefined
    /** @type {Promise<unknown>} */
    this.writeChain = Promise.resolve()
  }

  /** Load both documents once; absent files read as empty state. */
  async load() {
    if (this.servers !== undefined && this.hosts !== undefined) return
    const serversDocument = await readJson(this.serversFile)
    const hostsDocument = await readJson(this.hostsFile)
    this.servers = normalizeServersDocument(serversDocument, this.serversFile)
    this.hosts = normalizeHostsDocument(hostsDocument, this.hostsFile)
  }

  /**
   * Snapshot every configured server, optionally with the trusted host key.
   * @param {(server: object) => Promise<{ fingerprint?: string }>} [decorate] - extra per-server facts.
   * @returns {Promise<object[]>} public records.
   */
  async list(decorate) {
    await this.load()
    const servers = this.servers.map(publicServer)
    if (decorate === undefined) return servers
    return Promise.all(servers.map(async (server) => ({ ...server, ...(await decorate(server)) })))
  }

  /**
   * Resolve a server by its exact id or, failing that, its name (case-insensitive).
   * @param {string} idOrName - the reference the caller used.
   * @returns {Promise<object|undefined>} the stored record.
   */
  async get(idOrName) {
    await this.load()
    const reference = idOrName.trim()
    return this.servers.find((server) => server.id === reference)
      ?? this.servers.find((server) => server.name.toLowerCase() === reference.toLowerCase())
  }

  /**
   * Insert or update one server.
   * @param {unknown} input - validated server payload.
   * @returns {Promise<object>} the stored record.
   */
  async upsert(input) {
    await this.load()
    const reference = (input !== null && typeof input === 'object') ? /** @type {Record<string, unknown>} */ (input).id : undefined
    const existing = typeof reference === 'string' ? this.servers.find((server) => server.id === reference) : undefined
    const next = normalizeServerInput(input, existing, this.servers)
    if (existing) {
      const index = this.servers.indexOf(existing)
      this.servers[index] = next
    } else {
      this.servers.push(next)
    }
    await this.persistServers()
    return next
  }

  /**
   * Remove one server.
   * @param {string} id - exact server id.
   * @returns {Promise<object|undefined>} the removed record.
   */
  async remove(id) {
    await this.load()
    const index = this.servers.findIndex((server) => server.id === id)
    if (index < 0) return undefined
    const [removed] = this.servers.splice(index, 1)
    await this.persistServers()
    return removed
  }

  /**
   * The host key this machine remembers for a server's endpoint.
   * @param {{host: string, port: number}} server - the stored server.
   * @returns {Promise<string|undefined>} the OpenSSH-style fingerprint.
   */
  async expectedHostKey(server) {
    await this.load()
    return this.hosts[endpointOf(server)]
  }

  /**
   * Remember a host key for a server's endpoint.
   * @param {{host: string, port: number}} server - the stored server.
   * @param {string} fingerprint - the OpenSSH-style fingerprint to trust.
   * @returns {Promise<void>} completion after the write.
   */
  async rememberHostKey(server, fingerprint) {
    await this.load()
    const endpoint = endpointOf(server)
    if (this.hosts[endpoint] === fingerprint) return
    this.hosts[endpoint] = fingerprint
    await this.persistHosts()
  }

  /**
   * Forget the trusted host key of a server's endpoint.
   * @param {{host: string, port: number}} server - the stored server.
   * @returns {Promise<void>} completion after the write.
   */
  async forgetHostKey(server) {
    await this.load()
    const endpoint = endpointOf(server)
    if (!(endpoint in this.hosts)) return
    delete this.hosts[endpoint]
    await this.persistHosts()
  }

  /**
   * Every remembered endpoint, for diagnostics.
   * @returns {Promise<Record<string, string>>} endpoint to fingerprint.
   */
  async hostKeys() {
    await this.load()
    return { ...this.hosts }
  }

  /** Persist the server list, serialized with other writes. */
  persistServers() {
    return this.enqueue(async () => {
      await writeJson(this.serversFile, { version: DATA_VERSION, servers: this.servers ?? [] })
    })
  }

  /** Persist the known-host map, serialized with other writes. */
  persistHosts() {
    return this.enqueue(async () => {
      await writeJson(this.hostsFile, { version: DATA_VERSION, hosts: this.hosts ?? {} })
    })
  }

  /**
   * Serialize one state write behind every earlier one.
   * @param {() => Promise<void>} operation - the write to run.
   * @returns {Promise<void>} completion of that write.
   */
  enqueue(operation) {
    const next = this.writeChain.then(operation, operation)
    this.writeChain = next.catch(() => undefined)
    return next
  }
}

/**
 * Read one of the plugin's `[type, field, required]` values.
 * @param {unknown} value - the raw input value.
 * @param {string} field - field name used in the failure message.
 * @param {number} limit - maximum accepted length.
 * @param {boolean} required - whether an empty value is refused.
 * @returns {string} the trimmed value (empty when optional and absent).
 */
function readText(value, field, limit, required) {
  if (value === undefined || value === null) {
    if (required) throw new StoreError('INVALID_INPUT', `${field} is required`)
    return ''
  }
  if (typeof value !== 'string') throw new StoreError('INVALID_INPUT', `${field} must be a string`)
  const trimmed = value.trim()
  if (required && trimmed === '') throw new StoreError('INVALID_INPUT', `${field} is required`)
  if (trimmed.length > limit) throw new StoreError('INVALID_INPUT', `${field} is longer than ${limit} characters`)
  return trimmed
}

/**
 * Validate a loaded `servers.json`.
 * @param {unknown} document - parsed file content, or undefined when absent.
 * @param {string} file - source path for the failure message.
 * @returns {object[]} the stored servers.
 */
function normalizeServersDocument(document, file) {
  if (document === undefined) return []
  if (document === null || typeof document !== 'object' || !Array.isArray(document.servers)) {
    throw new StoreError('CORRUPT_DATA', `${file} does not hold a server list; move it aside to start over`)
  }
  return document.servers.filter((server) => server !== null && typeof server === 'object' && typeof server.id === 'string' && typeof server.host === 'string')
}

/**
 * Validate a loaded `known-hosts.json`.
 * @param {unknown} document - parsed file content, or undefined when absent.
 * @param {string} file - source path for the failure message.
 * @returns {Record<string, string>} endpoint to fingerprint.
 */
function normalizeHostsDocument(document, file) {
  if (document === undefined) return {}
  if (document === null || typeof document !== 'object' || document.hosts === null || typeof document.hosts !== 'object') {
    throw new StoreError('CORRUPT_DATA', `${file} does not hold a host-key map; move it aside to start over`)
  }
  const hosts = {}
  for (const [endpoint, fingerprint] of Object.entries(document.hosts)) {
    if (typeof fingerprint === 'string') hosts[endpoint] = fingerprint
  }
  return hosts
}

/**
 * Read one JSON document; a missing file is empty state, not a failure.
 * @param {string} file - absolute path.
 * @returns {Promise<unknown>} parsed content or undefined.
 */
async function readJson(file) {
  let text
  try {
    text = await fsp.readFile(file, 'utf8')
  } catch (error) {
    if (error !== null && typeof error === 'object' && error.code === 'ENOENT') return undefined
    throw error
  }
  if (text.trim() === '') return undefined
  try {
    return JSON.parse(text)
  } catch {
    throw new StoreError('CORRUPT_DATA', `${file} is not valid JSON; move it aside to start over`)
  }
}

/**
 * Write one JSON document atomically, owner-readable only.
 * @param {string} file - absolute path.
 * @param {unknown} value - serializable content.
 * @returns {Promise<void>} completion after the rename.
 */
async function writeJson(file, value) {
  await fsp.mkdir(path.dirname(file), { recursive: true, mode: 0o700 })
  const temporary = `${file}.${process.pid}.${randomBytes(4).toString('hex')}.tmp`
  await fsp.writeFile(temporary, `${JSON.stringify(value, null, 2)}\n`, { mode: 0o600 })
  await fsp.rename(temporary, file)
}
