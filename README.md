# Remote servers (SSH) for DeepSeek Harness

A DSH plugin that adds a **Remote servers** panel to the sidebar and lets the agent operate SSH hosts from a conversation:

- **Panel** — add, edit, delete, and test SSH servers; run commands and browse remote directories without leaving the GUI.
- **Agent tools** — `ssh_servers`, `ssh_exec`, `ssh_list`, `ssh_upload`, and `ssh_download`.

Both halves share one engine and one set of stored hosts, so a server you configure in the panel is immediately usable by the agent.

## Where to find it

The sidebar entry is labelled **Remote servers** (Chinese: **远程服务器**) and sits with the other panel icons. The page it opens shows the server list on the left and the selected server on the right: connection facts, a command runner, and a remote file browser.

Every tool needs the server **id or name** shown by `ssh_servers`, so the agent calls `ssh_servers` first.

## Authentication

- **Private key** — the key path is expanded (`~/...` works), the key file is read on each connection, and an optional passphrase can be stored.
- **Password** — used for both password authentication and servers that only offer `keyboard-interactive`.

Passwords and passphrases live in the Host **credential store** (one record per server, `ssh-remote/<server id>`), never in the host list file. The repository of hosts itself is plain JSON in the plugin's `data/` directory, so you can inspect, back up, or hand-edit it:

```
data/servers.json     # host list; no secrets
data/known-hosts.json # endpoint → trusted host-key fingerprint
```

Override the directory with the row's `dataDir` config when you want the data elsewhere:

```yaml
- id: ssh-remote
  name: '@local/dsh-ssh-remote'
  config:
    dataDir: D:/dsh-data/ssh-remote
```

## Host-key pinning

The first successful connection records the server's host key (`SHA256:…`) for that `host:port` endpoint. Every later connection is rejected with `HOST_KEY_MISMATCH` if the key changed. That is deliberate: a changed key is either a reinstalled server or an interception.

When it really was a reinstall, use **Reset host key** in the panel (or the `forgetHostKey` action) and the next connection trusts the new key.

A server on a different port is a different endpoint with its own pinned key.

## Safety and limits

- Every tool and panel action opens a **fresh connection and closes it afterwards**. No long-lived authenticated sockets survive a tool call, a plugin reload, or a cancelled command.
- Commands are **non-interactive** and bounded: `ssh_exec` defaults to a 60 s timeout (300 s maximum) and truncates each output stream at 24 000 characters, saying so in the result. The panel runner allows 200 000 characters per stream.
- `ssh_exec` and the panel runner must **not** be used for interactive programs (`vim`, `top`, password prompts); use a one-shot command instead.
- SFTP operations (`ssh_list`, `ssh_upload`, `ssh_download`, and the panel browser) need the server to accept the SFTP subsystem. Servers that disable it still work for commands.
- Cancelling a tool call closes that connection, which also ends the remote process tree started under it.
- The plugin writes its own data files and needs no write access anywhere else.

## Turning it off

Disable the plugin in **Settings → Plugins**. The sidebar entry, the page, and all five tools disappear; the panel route stops answering, and no stored data is removed.

## Development

```
index.js          plugin entry: config, store, tool and route registration
client.js         browser half: sidebar entry, panel page, zh/en dictionaries; styles ride the module registration meta
lib/store.js      data/servers.json and data/known-hosts.json
lib/secrets.js    credential-store records (passwords and passphrases)
lib/ssh.js        ssh2 connections, command execution, SFTP, error codes
lib/tools.js      the five agent tools
lib/api.js        POST /api/ssh-remote.api for the panel
```

The bundle depends on `ssh2`, which resolves from this directory's own `node_modules`. Installing the directory as a `link:` package does not bring dependencies along, so run `npm install` here after cloning or moving it.

Requires DeepSeek Harness `^0.3.0-rc.2` (`engines.dsh` in `package.json`). The agent tools declare `host: 'independent'` — each call reaches the machine named by its own `server` argument — so they keep working unchanged in sessions whose tool calls are bound to a selected execution host.
