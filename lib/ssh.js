/**
 * The SSH engine behind every agent tool and panel action.
 *
 * Connections are opened per operation and closed afterwards: the plugin keeps
 * no long-lived sockets, so a plugin reload, a network change, or a cancelled
 * command can never leave a stale authenticated session around. Every failure
 * is normalized into an {@link SshError} whose `code` the panel and the model
 * can act on.
 */
import { createHash } from 'node:crypto'
import fsp from 'node:fs/promises'
import path from 'node:path'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { Client } = require('ssh2')

/** Per-stream cap for tool-facing output; the panel asks for more. */
export const TOOL_OUTPUT_LIMIT = 24_000
/** Per-stream cap for panel-facing output. */
export const PANEL_OUTPUT_LIMIT = 200_000
/** The longest single command the tools accept. */
export const MAX_TIMEOUT_MS = 300_000
/** The default per-command timeout. */
export const DEFAULT_TIMEOUT_MS = 60_000

/** One normalized SSH failure. */
export class SshError extends Error {
  /**
   * @param {string} code - a stable machine code such as `AUTH_FAILED`.
   * @param {string} message - a user-readable explanation.
   * @param {object} [details] - optional extra facts for the panel.
   */
  constructor(code, message, details) {
    super(message)
    this.name = 'SshError'
    this.code = code
    if (details !== undefined) this.details = details
  }
}

/**
 * The OpenSSH-style fingerprint of a host key.
 * @param {Buffer|Uint8Array} key - the raw host public key.
 * @returns {string} `SHA256:<base64 without padding>`.
 */
export function fingerprintOf(key) {
  return `SHA256:${createHash('sha256').update(key).digest('base64').replace(/=+$/, '')}`
}

/**
 * Build the ssh2 authentication options for one server.
 * @param {object} server - the stored server record.
 * @param {{password?: string, passphrase?: string}} secret - stored secrets.
 * @returns {Promise<object>} connection options merged onto the connect config.
 */
async function authenticationOf(server, secret) {
  if (server.auth === 'password') {
    if (typeof secret.password !== 'string' || secret.password === '') {
      throw new SshError('MISSING_PASSWORD', `No password is stored for server "${server.name}". Save it in the Remote servers panel first.`)
    }
    return { password: secret.password }
  }
  if (typeof server.keyPath !== 'string' || server.keyPath === '') {
    throw new SshError('MISSING_KEY_PATH', `Server "${server.name}" uses key authentication but has no private key path.`)
  }
  let privateKey
  try {
    privateKey = await fsp.readFile(server.keyPath)
  } catch (error) {
    const reason = error !== null && typeof error === 'object' && typeof error.code === 'string' ? error.code : 'read error'
    throw new SshError('KEY_UNREADABLE', `Cannot read the private key at ${server.keyPath} (${reason}).`)
  }
  return { privateKey, ...(typeof secret.passphrase === 'string' && secret.passphrase !== '' ? { passphrase: secret.passphrase } : {}) }
}

/**
 * Open one authenticated connection.
 * @param {object} server - the stored server record.
 * @param {{password?: string, passphrase?: string}} secret - stored secrets.
 * @param {{expectedHostKey?: string, signal?: AbortSignal}} options - trust and cancellation.
 * @returns {Promise<{client: import('ssh2').Client, hostKey: string|undefined, observed: boolean}>} the ready client.
 */
export async function connect(server, secret, options = {}) {
  const { expectedHostKey, signal } = options
  const auth = await authenticationOf(server, secret)
  signal?.throwIfAborted()
  const client = new Client()
  /** @type {{hostKey?: string, mismatch?: {expected: string, actual: string}}} */
  const seen = {}
  const ready = new Promise((resolve, reject) => {
    client.once('ready', resolve)
    client.once('error', reject)
  })
  client.on('keyboard-interactive', (_name, _instructions, _lang, prompts, finish) => {
    // Servers that only offer keyboard-interactive still accept the password.
    const answers = prompts.map(() => typeof secret.password === 'string' ? secret.password : '')
    finish(answers)
  })
  client.connect({
    host: server.host,
    port: server.port,
    username: server.username,
    readyTimeout: 20_000,
    keepaliveInterval: 10_000,
    keepaliveCountMax: 3,
    tryKeyboard: true,
    hostVerifier: (key) => {
      const fingerprint = fingerprintOf(key)
      seen.hostKey = fingerprint
      if (typeof expectedHostKey === 'string' && expectedHostKey !== '' && expectedHostKey !== fingerprint) {
        seen.mismatch = { expected: expectedHostKey, actual: fingerprint }
        return false
      }
      return true
    },
    ...auth,
  })
  const abort = () => {
    try {
      client.end()
    } catch {
      // Already closed.
    }
  }
  signal?.addEventListener?.('abort', abort, { once: true })
  try {
    await ready
  } catch (error) {
    signal?.removeEventListener?.('abort', abort)
    try {
      client.end()
    } catch {
      // Already closed.
    }
    throw translateConnectError(error, server, seen)
  }
  signal?.removeEventListener?.('abort', abort)
  return { client, hostKey: seen.hostKey, observed: expectedHostKey === undefined || expectedHostKey === '' }
}

/**
 * Close a client without throwing.
 * @param {import('ssh2').Client|undefined} client - the connection to close.
 * @returns {void}
 */
export function close(client) {
  if (client === undefined) return
  try {
    client.end()
  } catch {
    // Already closed.
  }
}

/**
 * Run one non-interactive shell command.
 * @param {import('ssh2').Client} client - a ready connection.
 * @param {string} command - the command line to run.
 * @param {{timeoutMs?: number, signal?: AbortSignal, maxBytes?: number}} options - budget and cancellation.
 * @returns {Promise<{exitCode: number|null, signal: string|null, stdout: string, stderr: string, truncated: boolean, durationMs: number}>} the result.
 */
export function run(client, command, options = {}) {
  const limit = options.maxBytes ?? TOOL_OUTPUT_LIMIT
  const timeoutMs = clampTimeout(options.timeoutMs)
  const startedAt = Date.now()
  return new Promise((resolve, reject) => {
    let settled = false
    let timer
    const finish = (fn, value) => {
      if (settled) return
      settled = true
      if (timer !== undefined) clearTimeout(timer)
      options.signal?.removeEventListener?.('abort', onAbort)
      fn(value)
    }
    const stop = () => {
      close(client)
    }
    const onAbort = () => {
      stop()
      finish(reject, new SshError('COMMAND_ABORTED', 'The command was cancelled.'))
    }
    if (options.signal?.aborted === true) {
      onAbort()
      return
    }
    options.signal?.addEventListener?.('abort', onAbort, { once: true })
    timer = setTimeout(() => {
      stop()
      finish(reject, new SshError('COMMAND_TIMEOUT', `The command did not finish within ${timeoutMs} ms.`))
    }, timeoutMs)
    client.exec(command, (error, stream) => {
      if (error !== undefined && error !== null) {
        finish(reject, new SshError('EXEC_FAILED', `The server refused to run the command: ${messageOf(error)}`))
        return
      }
      let stdout = ''
      let stderr = ''
      let truncated = false
      const append = (which, chunk) => {
        const text = chunk.toString('utf8')
        const current = which === 'stdout' ? stdout : stderr
        if (current.length + text.length > limit) {
          const room = Math.max(0, limit - current.length)
          if (which === 'stdout') stdout = current + text.slice(0, room)
          else stderr = current + text.slice(0, room)
          truncated = true
          return
        }
        if (which === 'stdout') stdout = current + text
        else stderr = current + text
      }
      stream.on('data', (chunk) => append('stdout', chunk))
      stream.stderr.on('data', (chunk) => append('stderr', chunk))
      stream.on('close', (code, signalName) => {
        finish(resolve, {
          exitCode: typeof code === 'number' ? code : null,
          signal: typeof signalName === 'string' ? signalName : null,
          stdout,
          stderr,
          truncated,
          durationMs: Date.now() - startedAt,
        })
      })
      stream.on('error', (streamError) => {
        finish(reject, new SshError('EXEC_FAILED', `The command stream failed: ${messageOf(streamError)}`))
      })
    })
  })
}

/**
 * Wrap a remote command with a working directory when one was requested.
 * @param {string} command - the raw command.
 * @param {string|undefined} cwd - an optional absolute remote directory.
 * @returns {string} the command line to execute.
 */
export function withWorkingDirectory(command, cwd) {
  if (typeof cwd !== 'string' || cwd.trim() === '') return command
  return `cd -- ${quotePosix(cwd.trim())} && ${command}`
}

/**
 * List one remote directory over SFTP.
 * @param {import('ssh2').Client} client - a ready connection.
 * @param {string} remotePath - the directory to list.
 * @returns {Promise<{path: string, entries: object[]}>} normalized entries.
 */
export async function listDirectory(client, remotePath) {
  const sftp = await openSftp(client)
  try {
    const resolved = typeof remotePath === 'string' && remotePath.trim() !== '' ? remotePath.trim() : '.'
    /** @type {import('ssh2').FileEntry[]} */
    const entries = await new Promise((resolve, reject) => {
      sftp.readdir(resolved, (error, list) => {
        if (error !== undefined && error !== null) reject(translateSftpError(error, resolved))
        else resolve(list ?? [])
      })
    })
    const normalized = entries.map((entry) => ({
      name: entry.filename,
      path: joinRemote(resolved, entry.filename),
      type: entry.attrs.isDirectory() ? 'dir' : entry.attrs.isSymbolicLink() ? 'link' : entry.attrs.isFile() ? 'file' : 'other',
      size: Number(entry.attrs.size ?? 0),
      modified: Number(entry.attrs.mtime ?? 0) * 1000,
      mode: Number(entry.attrs.mode ?? 0),
    }))
    normalized.sort((left, right) => (left.type === right.type ? left.name.localeCompare(right.name) : left.type === 'dir' ? -1 : 1))
    return { path: resolved, entries: normalized }
  } finally {
    try {
      sftp.end()
    } catch {
      // Already closed.
    }
  }
}

/**
 * Upload one local file over SFTP, creating missing remote directories once.
 * @param {import('ssh2').Client} client - a ready connection.
 * @param {string} localPath - the local source file.
 * @param {string} remotePath - the remote destination file.
 * @returns {Promise<{bytes: number}>} transferred size.
 */
export async function upload(client, localPath, remotePath) {
  const source = path.resolve(localPath)
  let size
  try {
    const info = await fsp.stat(source)
    if (!info.isFile()) throw new SshError('LOCAL_NOT_FILE', `${source} is not a file.`)
    size = info.size
  } catch (error) {
    if (error instanceof SshError) throw error
    const reason = error !== null && typeof error === 'object' && typeof error.code === 'string' ? error.code : 'read error'
    throw new SshError('LOCAL_IO', `Cannot read ${source} (${reason}).`)
  }
  const target = remotePath.trim()
  if (target === '') throw new SshError('INVALID_INPUT', 'remotePath is required.')
  const sftp = await openSftp(client)
  try {
    await fastPut(sftp, source, target)
    return { bytes: size }
  } finally {
    try {
      sftp.end()
    } catch {
      // Already closed.
    }
  }
}

/**
 * Download one remote file over SFTP, creating the local directory.
 * @param {import('ssh2').Client} client - a ready connection.
 * @param {string} remotePath - the remote source file.
 * @param {string} localPath - the local destination file.
 * @returns {Promise<{bytes: number}>} transferred size.
 */
export async function download(client, remotePath, localPath) {
  const source = remotePath.trim()
  if (source === '') throw new SshError('INVALID_INPUT', 'remotePath is required.')
  const target = path.resolve(localPath)
  await fsp.mkdir(path.dirname(target), { recursive: true })
  const sftp = await openSftp(client)
  try {
    const attrs = await new Promise((resolve, reject) => {
      sftp.stat(source, (error, value) => {
        if (error !== undefined && error !== null) reject(translateSftpError(error, source))
        else resolve(value)
      })
    })
    if (attrs.isDirectory()) throw new SshError('REMOTE_NOT_FILE', `${source} is a directory; ssh_download copies files.`)
    await new Promise((resolve, reject) => {
      sftp.fastGet(source, target, (error) => {
        if (error !== undefined && error !== null) reject(translateSftpError(error, source))
        else resolve(undefined)
      })
    })
    return { bytes: Number(attrs.size ?? 0) }
  } finally {
    try {
      sftp.end()
    } catch {
      // Already closed.
    }
  }
}

/**
 * Run the readiness probe shown by the panel's Test action.
 * @param {import('ssh2').Client} client - a ready connection.
 * @returns {Promise<string>} a one-line description of the remote host.
 */
export async function probe(client) {
  const result = await run(client, 'uname -srm 2>/dev/null || hostname', { timeoutMs: 15_000, maxBytes: 4_000 })
  const text = (result.stdout || result.stderr).trim().split('\n')[0] ?? ''
  return text === '' ? 'connected' : text
}

/**
 * Open one SFTP channel.
 * @param {import('ssh2').Client} client - a ready connection.
 * @returns {Promise<import('ssh2').SFTPWrapper>} the channel.
 */
function openSftp(client) {
  return new Promise((resolve, reject) => {
    client.sftp((error, sftp) => {
      if (error !== undefined && error !== null) reject(new SshError('SFTP_UNAVAILABLE', `The server did not open an SFTP channel: ${messageOf(error)}`))
      else resolve(sftp)
    })
  })
}

/**
 * Upload with one directory-creation retry.
 * @param {import('ssh2').SFTPWrapper} sftp - the channel.
 * @param {string} source - local file.
 * @param {string} target - remote file.
 * @returns {Promise<void>} completion of the transfer.
 */
async function fastPut(sftp, source, target) {
  try {
    await putOnce(sftp, source, target)
  } catch (error) {
    if (!looksMissing(error)) throw translateSftpError(error, target)
    await ensureRemoteDirectory(sftp, remoteDirectoryOf(target))
    try {
      await putOnce(sftp, source, target)
    } catch (retryError) {
      throw translateSftpError(retryError, target)
    }
  }
}

/**
 * One `fastPut` attempt.
 * @param {import('ssh2').SFTPWrapper} sftp - the channel.
 * @param {string} source - local file.
 * @param {string} target - remote file.
 * @returns {Promise<void>} completion of the transfer.
 */
function putOnce(sftp, source, target) {
  return new Promise((resolve, reject) => {
    sftp.fastPut(source, target, (error) => {
      if (error !== undefined && error !== null) reject(error)
      else resolve(undefined)
    })
  })
}

/**
 * Create every missing ancestor of one remote directory, best effort.
 * @param {import('ssh2').SFTPWrapper} sftp - the channel.
 * @param {string} directory - an absolute remote directory.
 * @returns {Promise<void>} completion of the best-effort sequence.
 */
async function ensureRemoteDirectory(sftp, directory) {
  if (directory === '' || directory === '.' || directory === '/') return
  const segments = directory.split('/').filter((segment) => segment !== '')
  let current = directory.startsWith('/') ? '' : '.'
  for (const segment of segments) {
    current = current === '' ? `/${segment}` : `${current}/${segment}`
    await new Promise((resolve) => {
      sftp.mkdir(current, () => resolve(undefined))
    })
  }
}

/**
 * The directory part of a POSIX-style remote path.
 * @param {string} remotePath - the remote path.
 * @returns {string} its parent directory, or an empty string.
 */
function remoteDirectoryOf(remotePath) {
  const index = remotePath.lastIndexOf('/')
  if (index < 0) return ''
  if (index === 0) return '/'
  return remotePath.slice(0, index)
}

/**
 * Join one remote directory and file name.
 * @param {string} directory - the parent directory.
 * @param {string} name - the entry name.
 * @returns {string} the joined POSIX path.
 */
function joinRemote(directory, name) {
  if (name.startsWith('/')) return name
  if (directory === '.' || directory === '') return name
  return directory.endsWith('/') ? `${directory}${name}` : `${directory}/${name}`
}

/**
 * Quote one value for a POSIX shell.
 * @param {string} value - the raw value.
 * @returns {string} a single-quoted shell word.
 */
function quotePosix(value) {
  return `'${value.replace(/'/g, `'\\''`)}'`
}

/**
 * Whether an SFTP error means the target path is missing.
 * @param {unknown} error - the raw failure.
 * @returns {boolean} whether a parent-directory retry can help.
 */
function looksMissing(error) {
  if (error === null || typeof error !== 'object') return false
  const record = /** @type {{code?: unknown, message?: unknown}} */ (error)
  if (record.code === 2) return true
  return typeof record.message === 'string' && /no such file|does not exist|not found/i.test(record.message)
}

/**
 * Normalize one SFTP failure.
 * @param {unknown} error - the raw failure.
 * @param {string} remotePath - the path the operation addressed.
 * @returns {SshError} the normalized failure.
 */
function translateSftpError(error, remotePath) {
  if (error instanceof SshError) return error
  const message = messageOf(error)
  if (looksMissing(error)) return new SshError('REMOTE_NOT_FOUND', `${remotePath} does not exist on the server.`)
  if (/permission denied/i.test(message)) return new SshError('REMOTE_PERMISSION_DENIED', `The server refused access to ${remotePath}.`)
  const code = error !== null && typeof error === 'object' && typeof error.code === 'number' ? error.code : undefined
  return new SshError('SFTP_FAILED', code === undefined ? `SFTP operation on ${remotePath} failed: ${message}` : `SFTP operation on ${remotePath} failed (code ${code}): ${message}`)
}

/**
 * Normalize one connection failure into a code the panel explains and the
 * model can act on.
 * @param {unknown} error - the raw ssh2 failure.
 * @param {object} server - the server being reached.
 * @param {{hostKey?: string, mismatch?: {expected: string, actual: string}}} seen - host-key facts gathered during the handshake.
 * @returns {SshError} the normalized failure.
 */
function translateConnectError(error, server, seen) {
  if (seen.mismatch !== undefined) {
    return new SshError(
      'HOST_KEY_MISMATCH',
      `The host key of ${server.host}:${server.port} changed. It was ${seen.mismatch.expected} and is now ${seen.mismatch.actual}. If the server was reinstalled or moved on purpose, reset the saved host key in the Remote servers panel; otherwise stop, because this can be an interception.`,
      { expected: seen.mismatch.expected, actual: seen.mismatch.actual },
    )
  }
  const message = messageOf(error)
  const code = error !== null && typeof error === 'object' && typeof error.code === 'string' ? error.code : undefined
  const level = error !== null && typeof error === 'object' && typeof error.level === 'string' ? error.level : undefined
  if (code === 'ECONNREFUSED') return new SshError('CONNECTION_REFUSED', `Connection to ${server.host}:${server.port} was refused. Is the SSH service running on that port?`)
  if (code === 'ENOTFOUND' || code === 'EAI_AGAIN') return new SshError('HOST_NOT_FOUND', `Cannot resolve host name "${server.host}".`)
  if (code === 'ETIMEDOUT' || code === 'EHOSTUNREACH' || code === 'ENETUNREACH' || level === 'client-timeout' || /timed? ?out/i.test(message)) {
    return new SshError('CONNECTION_TIMEOUT', `Connection to ${server.host}:${server.port} timed out. Check the address, the port, and any firewall in between.`)
  }
  if (/authentication methods failed|authentication failed|no supported authentication/i.test(message) || level === 'client-authentication') {
    return new SshError('AUTH_FAILED', `The server rejected the credentials for "${server.username}". Check the password or private key.`)
  }
  if (/encrypted private key|bad passphrase|passphrase/i.test(message)) {
    return new SshError('KEY_PASSPHRASE', `The private key needs a passphrase that is missing or wrong: ${message}`)
  }
  if (/privateKey value does not contain|Cannot parse privateKey|unsupported key/i.test(message)) {
    return new SshError('KEY_INVALID', `The private key of server "${server.name}" could not be parsed: ${message}`)
  }
  if (/handshake|no matching|client-timeout/i.test(message)) {
    return new SshError('HANDSHAKE_FAILED', `The SSH handshake with ${server.host}:${server.port} failed: ${message}`)
  }
  return new SshError('CONNECT_FAILED', `Connection to ${server.host}:${server.port} failed: ${message}`)
}

/**
 * Clamp one requested command timeout.
 * @param {unknown} value - the caller's request.
 * @returns {number} a positive timeout within the accepted range.
 */
export function clampTimeout(value) {
  const numeric = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(numeric) || numeric <= 0) return DEFAULT_TIMEOUT_MS
  return Math.min(Math.round(numeric), MAX_TIMEOUT_MS)
}

/**
 * Render one failure message.
 * @param {unknown} error - any thrown value.
 * @returns {string} its message.
 */
export function messageOf(error) {
  if (error instanceof Error) return error.message
  if (error !== null && typeof error === 'object' && typeof error.message === 'string') return error.message
  return String(error)
}
