/**
 * The model-facing tools of the Remote servers plugin.
 *
 * Every tool resolves its server by id or name from `ssh_servers`, opens one
 * short-lived connection, performs one operation, and closes it. Tool results
 * are deliberately bounded so a chatty remote command cannot flood the
 * context, and the truncation is stated in the rendered text.
 *
 * Each tool declares `host: 'independent'`: the machine a call reaches is
 * named by its own `server` argument, so a call takes no execution-host
 * target and must never be bound to the host a Session selected for other
 * tools (which would also fail such a call as HOST_UNSUPPORTED).
 */
import {
  DEFAULT_TIMEOUT_MS,
  MAX_TIMEOUT_MS,
  TOOL_OUTPUT_LIMIT,
  close,
  connect,
  download,
  listDirectory,
  messageOf,
  run,
  upload,
  withWorkingDirectory,
} from './ssh.js'
import { readSecret } from './secrets.js'

/** How many entries `ssh_list` reports before it stops. */
const LIST_ENTRY_LIMIT = 200

/**
 * Build every tool definition for one plugin activation.
 * @param {{store: import('./store.js').ServerStore, credentials: object|undefined}} deps - activated services.
 * @returns {object[]} tool definitions ready for `ctx.tools.register`.
 */
export function createTools(deps) {
  return [
    serversTool(deps),
    execTool(deps),
    listTool(deps),
    uploadTool(deps),
    downloadTool(deps),
  ]
}

/**
 * Resolve a server reference and run one operation on a fresh connection.
 * @param {object} deps - activated services.
 * @param {string} reference - server id or name.
 * @param {AbortSignal} signal - the calling tool's cancellation.
 * @param {(server: object, client: object) => Promise<any>} operation - the work to run.
 * @returns {Promise<{server: object, result: any}>} the resolved server and the operation's result.
 */
async function onServer(deps, reference, signal, operation) {
  const server = await deps.store.get(reference)
  if (server === undefined) {
    throw new Error(`Unknown server "${reference}". Call ssh_servers to list the configured servers.`)
  }
  const secret = await readSecret(deps.credentials, server.id)
  const expectedHostKey = await deps.store.expectedHostKey(server)
  let session
  try {
    session = await connect(server, secret, { expectedHostKey, signal })
  } catch (error) {
    throw new Error(describeFailure(error))
  }
  try {
    if (session.observed && typeof session.hostKey === 'string') {
      try {
        await deps.store.rememberHostKey(server, session.hostKey)
      } catch {
        // Remembering the key is best effort: the next connection simply asks again.
      }
    }
    const result = await operation(server, session.client)
    return { server, result }
  } catch (error) {
    throw new Error(describeFailure(error))
  } finally {
    close(session.client)
  }
}

/**
 * Turn one normalized failure into the text the model reads.
 * @param {unknown} error - any failure from the SSH engine.
 * @returns {string} a self-describing message.
 */
function describeFailure(error) {
  if (error !== null && typeof error === 'object' && typeof error.code === 'string' && typeof error.message === 'string') {
    return `${error.message} (${error.code})`
  }
  return messageOf(error)
}

/**
 * Validate one required string argument.
 * @param {unknown} value - the raw argument.
 * @param {string} name - the argument name.
 * @returns {string} the trimmed value.
 */
function requiredString(value, name) {
  if (typeof value !== 'string' || value.trim() === '') throw new Error(`${name} must be a non-empty string.`)
  return value
}

/**
 * `ssh_servers`: discover the configured remote servers.
 * @param {object} deps - activated services.
 * @returns {object} tool definition.
 */
function serversTool(deps) {
  return {
    name: 'ssh_servers',
    description: 'List the remote servers configured in the Remote servers panel, with the id or name every other ssh_ tool expects. Call it before operating a server you have not used yet.',
    parameters: { type: 'object', properties: {}, required: [], additionalProperties: false },
    host: 'independent',
    isConcurrencySafe: () => true,
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        required: ['servers'],
        properties: {
          servers: {
            type: 'array',
            items: {
              type: 'object',
              additionalProperties: false,
              required: ['id', 'name', 'host', 'port', 'username', 'auth'],
              properties: {
                id: { type: 'string' },
                name: { type: 'string' },
                host: { type: 'string' },
                port: { type: 'integer' },
                username: { type: 'string' },
                auth: { type: 'string', enum: ['key', 'password'] },
              },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: value.servers.length === 0
          ? 'No remote server is configured. Add one in the Remote servers panel first.'
          : ['Configured remote servers:', ...value.servers.map((server) => `- ${server.name} [${server.id}]: ${server.username}@${server.host}:${server.port} (${server.auth === 'key' ? 'key' : 'password'} auth)`)].join('\n'),
      }],
    },
    async execute() {
      const stored = await deps.store.list()
      return {
        servers: stored.map((server) => ({
          id: server.id,
          name: server.name,
          host: server.host,
          port: server.port,
          username: server.username,
          auth: server.auth,
        })),
      }
    },
  }
}

/**
 * `ssh_exec`: run one shell command on a remote server.
 * @param {object} deps - activated services.
 * @returns {object} tool definition.
 */
function execTool(deps) {
  return {
    name: 'ssh_exec',
    description: 'Run one non-interactive shell command on a configured remote server over SSH and return its exit code, stdout, and stderr. The command runs in the remote account\'s login shell from the home directory unless cwd names another directory. Long output is truncated; use ssh_list to inspect directories and ssh_download to fetch files.',
    parameters: {
      type: 'object',
      additionalProperties: false,
      required: ['server', 'command'],
      properties: {
        server: { type: 'string', description: 'Server id or name from ssh_servers.' },
        command: { type: 'string', description: 'The shell command line to run on the server.' },
        cwd: { type: 'string', description: 'Optional absolute remote directory to run in.' },
        timeoutMs: { type: 'number', description: `Optional timeout in milliseconds (default ${DEFAULT_TIMEOUT_MS}, max ${MAX_TIMEOUT_MS}).` },
      },
    },
    host: 'independent',
    isConcurrencySafe: () => false,
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        required: ['server', 'command', 'exitCode', 'stdout', 'stderr', 'truncated', 'durationMs'],
        properties: {
          server: { type: 'string' },
          command: { type: 'string' },
          exitCode: { oneOf: [{ type: 'integer' }, { type: 'null' }] },
          stdout: { type: 'string' },
          stderr: { type: 'string' },
          truncated: { type: 'boolean' },
          durationMs: { type: 'integer' },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: renderExec(value),
      }],
    },
    async execute(args, exec) {
      const reference = requiredString(args?.server, 'server')
      const command = requiredString(args?.command, 'command')
      const cwd = typeof args?.cwd === 'string' && args.cwd.trim() !== '' ? args.cwd.trim() : undefined
      const timeoutMs = args?.timeoutMs === undefined ? DEFAULT_TIMEOUT_MS : Number(args.timeoutMs)
      if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) throw new Error('timeoutMs must be a positive number.')
      const { server, result } = await onServer(deps, reference, exec.signal, (target, client) => run(
        client,
        withWorkingDirectory(command, cwd),
        { timeoutMs, signal: exec.signal, maxBytes: TOOL_OUTPUT_LIMIT },
      ))
      return {
        server: server.name,
        command,
        exitCode: result.exitCode,
        stdout: result.stdout,
        stderr: result.stderr,
        truncated: result.truncated,
        durationMs: result.durationMs,
      }
    },
  }
}

/**
 * `ssh_list`: list one remote directory.
 * @param {object} deps - activated services.
 * @returns {object} tool definition.
 */
function listTool(deps) {
  return {
    name: 'ssh_list',
    description: 'List one directory on a configured remote server over SFTP. Entries are sorted with directories first; large listings are truncated. Use ssh_download to fetch a file and ssh_upload to send one.',
    parameters: {
      type: 'object',
      additionalProperties: false,
      required: ['server'],
      properties: {
        server: { type: 'string', description: 'Server id or name from ssh_servers.' },
        path: { type: 'string', description: 'Absolute remote directory, or "." for the login directory. Defaults to ".".' },
      },
    },
    host: 'independent',
    isConcurrencySafe: () => true,
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        required: ['server', 'path', 'entries', 'truncated'],
        properties: {
          server: { type: 'string' },
          path: { type: 'string' },
          truncated: { type: 'boolean' },
          entries: {
            type: 'array',
            items: {
              type: 'object',
              additionalProperties: false,
              required: ['name', 'path', 'type', 'size', 'modified'],
              properties: {
                name: { type: 'string' },
                path: { type: 'string' },
                type: { type: 'string', enum: ['dir', 'file', 'link', 'other'] },
                size: { type: 'integer' },
                modified: { type: 'integer' },
              },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: renderListing(value),
      }],
    },
    async execute(args, exec) {
      const reference = requiredString(args?.server, 'server')
      const path = typeof args?.path === 'string' && args.path.trim() !== '' ? args.path.trim() : '.'
      const { server, result: listing } = await onServer(deps, reference, exec.signal, (target, client) => listDirectory(client, path))
      return {
        server: server.name,
        path: listing.path,
        truncated: listing.entries.length > LIST_ENTRY_LIMIT,
        entries: listing.entries.slice(0, LIST_ENTRY_LIMIT).map((entry) => ({
          name: entry.name,
          path: entry.path,
          type: entry.type,
          size: entry.size,
          modified: entry.modified,
        })),
      }
    },
  }
}

/**
 * `ssh_upload`: send one local file to a remote server.
 * @param {object} deps - activated services.
 * @returns {object} tool definition.
 */
function uploadTool(deps) {
  return {
    name: 'ssh_upload',
    description: 'Copy one local file to a configured remote server over SFTP. Missing remote parent directories are created. Pass an absolute remote destination path.',
    parameters: {
      type: 'object',
      additionalProperties: false,
      required: ['server', 'localPath', 'remotePath'],
      properties: {
        server: { type: 'string', description: 'Server id or name from ssh_servers.' },
        localPath: { type: 'string', description: 'Absolute path of the local file to send.' },
        remotePath: { type: 'string', description: 'Absolute destination path on the server.' },
      },
    },
    host: 'independent',
    isConcurrencySafe: () => false,
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        required: ['server', 'localPath', 'remotePath', 'bytes'],
        properties: {
          server: { type: 'string' },
          localPath: { type: 'string' },
          remotePath: { type: 'string' },
          bytes: { type: 'integer' },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `Uploaded ${formatBytes(value.bytes)} from ${value.localPath} to ${value.remotePath} on ${value.server}.`,
      }],
    },
    async execute(args, exec) {
      const reference = requiredString(args?.server, 'server')
      const localPath = requiredString(args?.localPath, 'localPath')
      const remotePath = requiredString(args?.remotePath, 'remotePath')
      const { server, result } = await onServer(deps, reference, exec.signal, (target, client) => upload(client, localPath, remotePath))
      return { server: server.name, localPath, remotePath, bytes: result.bytes }
    },
  }
}

/**
 * `ssh_download`: fetch one remote file to the local machine.
 * @param {object} deps - activated services.
 * @returns {object} tool definition.
 */
function downloadTool(deps) {
  return {
    name: 'ssh_download',
    description: 'Copy one file from a configured remote server to the local machine over SFTP. Missing local parent directories are created.',
    parameters: {
      type: 'object',
      additionalProperties: false,
      required: ['server', 'remotePath', 'localPath'],
      properties: {
        server: { type: 'string', description: 'Server id or name from ssh_servers.' },
        remotePath: { type: 'string', description: 'Absolute path of the file on the server.' },
        localPath: { type: 'string', description: 'Absolute local destination path.' },
      },
    },
    host: 'independent',
    isConcurrencySafe: () => false,
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        required: ['server', 'localPath', 'remotePath', 'bytes'],
        properties: {
          server: { type: 'string' },
          localPath: { type: 'string' },
          remotePath: { type: 'string' },
          bytes: { type: 'integer' },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `Downloaded ${formatBytes(value.bytes)} from ${value.remotePath} on ${value.server} to ${value.localPath}.`,
      }],
    },
    async execute(args, exec) {
      const reference = requiredString(args?.server, 'server')
      const remotePath = requiredString(args?.remotePath, 'remotePath')
      const localPath = requiredString(args?.localPath, 'localPath')
      const { server, result } = await onServer(deps, reference, exec.signal, (target, client) => download(client, remotePath, localPath))
      return { server: server.name, localPath, remotePath, bytes: result.bytes }
    },
  }
}

/**
 * Render one command result for the model.
 * @param {object} value - the validated tool output.
 * @returns {string} markdown-free text.
 */
function renderExec(value) {
  const lines = [`${value.server} $ ${value.command}`, `exit ${value.exitCode === null ? 'unknown' : value.exitCode} in ${value.durationMs} ms`]
  if (value.stdout !== '') lines.push('', value.stdout.trimEnd())
  if (value.stderr !== '') lines.push('', 'stderr:', value.stderr.trimEnd())
  if (value.truncated) lines.push('', '(output truncated; rerun with redirection or a narrower filter to see the rest)')
  if (value.stdout === '' && value.stderr === '') lines.push('', '(no output)')
  return lines.join('\n')
}

/**
 * Render one directory listing for the model.
 * @param {object} value - the validated tool output.
 * @returns {string} the listing text.
 */
function renderListing(value) {
  if (value.entries.length === 0) return `${value.path} on ${value.server} is empty.`
  const lines = value.entries.map((entry) => {
    if (entry.type === 'dir') return `d ${entry.name}/`
    const size = entry.type === 'file' ? formatBytes(entry.size) : '-'
    return `${entry.type === 'link' ? 'l' : '-'} ${size} ${entry.name}`
  })
  if (value.truncated) lines.push(`(only the first ${LIST_ENTRY_LIMIT} entries are shown; narrow the listing or use ssh_exec with find/ls)`)
  return [`${value.path} on ${value.server}:`, ...lines].join('\n')
}

/**
 * Format a byte count for people and models.
 * @param {number} bytes - the count.
 * @returns {string} a compact size.
 */
function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`
}
