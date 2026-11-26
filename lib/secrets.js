/**
 * Secret storage for the Remote servers plugin.
 *
 * Passwords and key passphrases are credentials, not configuration: they live
 * in the Host credential store under this plugin's record scope, never in
 * `servers.json`. The store is optional at the service level, so every helper
 * degrades to "no secret stored" and the caller reports what is missing.
 */
import { StoreError } from './store.js'

/** This plugin's record scope inside the credential store. */
const SCOPE = 'ssh-remote'

/**
 * Every segment of a credential record key must match this pattern, or the
 * Host credential store refuses to load the whole document at startup. Server
 * ids therefore stay lowercase letters, digits, and hyphens.
 */
const KEY_SEGMENT = /^[a-z][a-z0-9-]*$/

/**
 * The credential record address of one server's secrets.
 * @param {string} serverId - the stored server id.
 * @returns {string} `<scope>/<id>` address.
 */
export function secretKey(serverId) {
  if (typeof serverId !== 'string' || !KEY_SEGMENT.test(serverId)) {
    throw new StoreError('INVALID_SERVER_ID', `server id "${String(serverId)}" cannot address a credential record`)
  }
  return `${SCOPE}/${serverId}`
}

/**
 * Read one server's stored secrets.
 * @param {object|undefined} credentials - the Host credential service, when present.
 * @param {string} serverId - the stored server id.
 * @returns {Promise<{password?: string, passphrase?: string}>} stored secrets, or an empty object.
 */
export async function readSecret(credentials, serverId) {
  if (credentials === undefined) return {}
  let record
  try {
    record = await credentials.readRecord(secretKey(serverId))
  } catch {
    return {}
  }
  if (record === undefined || record.kind !== 'api-key' || typeof record.key !== 'string') return {}
  try {
    const parsed = JSON.parse(record.key)
    if (parsed === null || typeof parsed !== 'object') return {}
    const secret = {}
    if (typeof parsed.password === 'string' && parsed.password !== '') secret.password = parsed.password
    if (typeof parsed.passphrase === 'string' && parsed.passphrase !== '') secret.passphrase = parsed.passphrase
    return secret
  } catch {
    return {}
  }
}

/**
 * Replace one server's stored secrets. An empty object removes the record.
 * @param {object|undefined} credentials - the Host credential service.
 * @param {string} serverId - the stored server id.
 * @param {{password?: string, passphrase?: string}} secret - the new secrets.
 * @returns {Promise<boolean>} whether a record now holds secrets.
 */
export async function writeSecret(credentials, serverId, secret) {
  const payload = {}
  if (typeof secret.password === 'string' && secret.password !== '') payload.password = secret.password
  if (typeof secret.passphrase === 'string' && secret.passphrase !== '') payload.passphrase = secret.passphrase
  if (credentials === undefined) {
    if (Object.keys(payload).length === 0) return false
    throw new StoreError('CREDENTIAL_STORE_UNAVAILABLE', 'this profile has no credential service, so a password cannot be stored')
  }
  if (Object.keys(payload).length === 0) {
    await credentials.deleteRecord(secretKey(serverId))
    return false
  }
  await credentials.modifyRecord(secretKey(serverId), async () => ({ kind: 'api-key', key: JSON.stringify(payload) }))
  return true
}

/**
 * Remove one server's stored secrets.
 * @param {object|undefined} credentials - the Host credential service.
 * @param {string} serverId - the stored server id.
 * @returns {Promise<void>} completion once the record is gone.
 */
export async function deleteSecret(credentials, serverId) {
  if (credentials === undefined) return
  // `deleteRecord` is a no-op when the record is absent, so any failure here is
  // real and must reach the caller: silently reporting a deleted secret that is
  // still stored would leave an orphan credential behind.
  await credentials.deleteRecord(secretKey(serverId))
}

/**
 * Report which secrets one server has without returning their values.
 * @param {object|undefined} credentials - the Host credential service.
 * @param {string} serverId - the stored server id.
 * @returns {Promise<{hasPassword: boolean, hasPassphrase: boolean}>} presence flags.
 */
export async function describeSecret(credentials, serverId) {
  const secret = await readSecret(credentials, serverId)
  return { hasPassword: typeof secret.password === 'string', hasPassphrase: typeof secret.passphrase === 'string' }
}
