/* Panel styles offered through the registration `meta` below: the renderer
   installs them while this module is materialized and removes them when the
   module is evicted, so no <style> element is appended by hand.
   The registration sits in a block on purpose: this bundle runs as a classic
   script, so a top-level `const CSS` would join the page's shared global
   lexical scope, and a second declaration of that name -- another plugin, or
   a second revision of this bundle -- would abort the other script. */
{
const CSS = `
    .dsh-ssh-root { display: flex; flex-direction: column; height: 100%; box-sizing: border-box; gap: 14px; overflow: hidden;
      padding: calc(var(--dsh-frame-top-clearance, 0px) + 20px) 24px 24px; color: var(--dsw-alias-label-primary); font-size: 13px; line-height: 1.5;
      color-scheme: light dark; }
    .dsh-ssh-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; flex: 0 0 auto; }
    .dsh-ssh-title { margin: 0; font-size: 20px; font-weight: 500; line-height: 28px; }
    .dsh-ssh-subtitle { margin: 4px 0 0; color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 20px; max-width: 660px; }
    .dsh-ssh-header-actions { display: flex; gap: 8px; flex-shrink: 0; }
    .dsh-ssh-body { display: flex; gap: 16px; flex: 1 1 auto; min-height: 0; }
    .dsh-ssh-list { display: flex; flex-direction: column; gap: 6px; width: 268px; flex: 0 0 268px; overflow-y: auto; padding-right: 4px; }
    .dsh-ssh-list-label { font-size: 11px; color: var(--dsw-alias-label-secondary); text-transform: uppercase; letter-spacing: 0.04em; padding: 0 2px 2px; }
    .dsh-ssh-server { display: block; width: 100%; box-sizing: border-box; text-align: left; cursor: pointer; color: inherit; font: inherit;
      border: 0.5px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-1); border-radius: var(--dsw-radius-sm); padding: 9px 11px;
      transition: background-color 120ms ease, border-color 120ms ease; }
    @media (hover: hover) {
      .dsh-ssh-server:hover { border-color: var(--dsw-alias-border-l3); background: var(--dsw-alias-interactive-bg-hover); }
    }
    .dsh-ssh-server:active { background: var(--dsw-alias-interactive-bg-active); }
    .dsh-ssh-server[data-active="true"] { border-color: var(--dsw-alias-brand-primary);
      background: color-mix(in srgb, var(--dsw-alias-brand-primary) 8%, var(--dsw-alias-bg-layer-1)); }
    .dsh-ssh-server:focus-visible { outline: none; background: var(--dsw-alias-interactive-bg-hover);
      box-shadow: inset 0 0 0 2px var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); }
    .dsh-ssh-server-name { display: flex; align-items: center; gap: 6px; font-weight: 500; font-size: 13px; line-height: 20px; }
    .dsh-ssh-server-text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .dsh-ssh-server-meta { margin-top: 2px; color: var(--dsw-alias-label-secondary); font-size: 11.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .dsh-ssh-dot { width: 7px; height: 7px; border-radius: 50%; flex: 0 0 auto; background: var(--dsw-alias-state-idle-primary); }
    .dsh-ssh-dot[data-tone="ok"] { background: var(--dsw-alias-state-success-primary); }
    .dsh-ssh-dot[data-tone="error"] { background: var(--dsw-alias-state-error-primary); }
    .dsh-ssh-dot[data-tone="busy"] { background: var(--dsw-alias-state-warn-primary); }
    .dsh-ssh-detail { display: flex; flex-direction: column; gap: 14px; flex: 1 1 auto; min-width: 0; overflow-y: auto; padding-right: 4px; }
    .dsh-ssh-card { border: 0.5px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-1); border-radius: var(--dsw-radius-md); padding: 13px 15px; }
    .dsh-ssh-card-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 10px; }
    .dsh-ssh-card-title { font-size: 14px; line-height: 22px; font-weight: 500; display: flex; align-items: center; gap: 8px; }
    .dsh-ssh-card-actions { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; }
    .dsh-ssh-card-actions .dsh-ssh-input { width: 220px; }
    .dsh-ssh-grid { display: grid; grid-template-columns: 88px minmax(0, 1fr); gap: 6px 12px; font-size: 12.5px; align-items: baseline; }
    .dsh-ssh-grid-label { color: var(--dsw-alias-label-secondary); }
    .dsh-ssh-grid-value { min-width: 0; overflow-wrap: anywhere; }
    .dsh-ssh-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace; font-size: 11.5px; }
    .dsh-ssh-btn { box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center; gap: 4px;
      height: 36px; padding: 0 14px; border: 0.5px solid transparent; border-radius: var(--dsw-radius-md);
      background: transparent; color: var(--dsw-alias-label-primary);
      font: inherit; font-size: 14px; line-height: 22px; cursor: pointer; white-space: nowrap;
      transition: background-color 120ms ease, border-color 120ms ease, color 120ms ease; }
    .dsh-ssh-btn[data-variant="default"] { border-color: var(--dsw-alias-border-l3); }
    @media (hover: hover) {
      .dsh-ssh-btn:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover-solid, var(--dsw-alias-interactive-bg-hover)); }
    }
    .dsh-ssh-btn:focus-visible { outline: none; box-shadow: 0 0 0 2px var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); }
    .dsh-ssh-btn:disabled { opacity: 0.4; cursor: default; }
    .dsh-ssh-btn[data-variant="primary"] { border-color: transparent;
      background: var(--dsw-alias-button-primary-fill, var(--dsw-alias-brand-primary));
      /* Filled-control copy follows the host convention: the foreground token inverts
         with the scheme, so it reads on the fill in both light and dark themes. */
      color: var(--dsw-alias-label-primary-foreground, var(--dsw-alias-bg-base)); font-weight: 500; }
    @media (hover: hover) {
      .dsh-ssh-btn[data-variant="primary"]:hover:not(:disabled) { background: var(--dsw-alias-button-primary-hover, color-mix(in srgb, var(--dsw-alias-brand-primary) 85%, var(--dsw-alias-bg-base))); }
    }
    .dsh-ssh-btn[data-variant="danger"] { border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 50%, transparent);
      background: transparent; color: var(--dsw-alias-state-error-primary); }
    @media (hover: hover) {
      .dsh-ssh-btn[data-variant="danger"]:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover-danger, var(--dsw-alias-interactive-bg-hover)); }
    }
    .dsh-ssh-btn[data-size="sm"] { height: 28px; padding: 0 10px; border-radius: var(--dsw-radius-sm); font-size: 12px; line-height: 18px; }
    .dsh-ssh-btn[data-variant="link"] { height: 28px; padding: 0 10px; border-color: transparent; border-radius: var(--dsw-radius-sm);
      background: transparent; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 18px; }
    @media (hover: hover) {
      .dsh-ssh-btn[data-variant="link"]:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-secondary); }
    }
    .dsh-ssh-banner { display: flex; gap: 8px; align-items: flex-start; border-radius: var(--dsw-radius-sm); padding: 9px 12px; font-size: 12.5px;
      border: 0.5px solid var(--dsw-alias-state-error-primary); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent); }
    .dsh-ssh-banner[data-tone="info"] { border-color: var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-2); }
    .dsh-ssh-banner-text { min-width: 0; overflow-wrap: anywhere; }
    .dsh-ssh-field { display: flex; flex-direction: column; gap: 5px; margin-bottom: 12px; }
    .dsh-ssh-field-row { display: flex; gap: 10px; }
    .dsh-ssh-field-row > .dsh-ssh-field { flex: 1 1 auto; min-width: 0; }
    .dsh-ssh-field-label { font-size: 12px; line-height: 18px; font-weight: 500; color: var(--dsw-alias-label-secondary); }
    .dsh-ssh-input, .dsh-ssh-textarea, .dsh-ssh-select { box-sizing: border-box; width: 100%;
      border: 0.5px solid var(--dsw-alias-border-l4); border-radius: var(--dsw-radius-md);
      background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary);
      font: inherit; font-size: 14px; line-height: 22px; outline: none;
      transition: border-color 120ms ease, box-shadow 120ms ease; }
    .dsh-ssh-input, .dsh-ssh-select { height: 32px; padding: 0 10px; }
    .dsh-ssh-textarea { min-height: 66px; padding: 8px 10px; resize: vertical; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 12px; line-height: 1.5; }
    .dsh-ssh-input::placeholder, .dsh-ssh-textarea::placeholder { color: var(--dsw-alias-label-dimmed); }
    .dsh-ssh-input:focus, .dsh-ssh-textarea:focus, .dsh-ssh-select:focus { outline: none; border-color: var(--dsw-alias-state-business-primary); }
    .dsh-ssh-input:disabled, .dsh-ssh-textarea:disabled, .dsh-ssh-select:disabled { opacity: 0.6; cursor: default; }
    /* Native dropdown dressed as a text field: the OS arrow (flush against the
       right edge) is replaced with the shared 12px caption chevron, a literal
       gray both themes resolve since data-URI SVGs cannot read CSS variables. */
    .dsh-ssh-select { appearance: none; -webkit-appearance: none; max-width: 240px; padding-right: 32px; cursor: pointer;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12' fill='none'%3E%3Cpath d='M3 4.5L6 7.5L9 4.5' stroke='%2381858C' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
      background-repeat: no-repeat; background-position: right 12px center; background-size: 12px 12px; }
    .dsh-ssh-hint { font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-tertiary); }
    .dsh-ssh-error-text { font-size: 12px; line-height: 18px; color: var(--dsw-alias-state-error-primary); overflow-wrap: anywhere; }
    .dsh-ssh-row-actions { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
    .dsh-ssh-output { border: 0.5px solid var(--dsw-alias-border-l1); border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-bg-layer-2); padding: 9px 11px;
      max-height: 260px; overflow: auto; white-space: pre-wrap; overflow-wrap: anywhere;
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 11.5px; line-height: 1.55; margin: 0; }
    .dsh-ssh-output[data-tone="error"] { border-color: var(--dsw-alias-state-error-primary); }
    .dsh-ssh-chips { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin: 8px 0 6px; font-size: 11.5px; color: var(--dsw-alias-label-secondary); }
    .dsh-ssh-chip { display: inline-flex; align-items: center; gap: 4px; border-radius: 999px; border: 0.5px solid var(--dsw-alias-border-l2);
      padding: 1px 8px; font-size: 11px; }
    .dsh-ssh-chip[data-tone="ok"] { color: var(--dsw-alias-state-success-primary); border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 45%, transparent); }
    .dsh-ssh-chip[data-tone="error"] { color: var(--dsw-alias-state-error-primary); border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 45%, transparent); }
    .dsh-ssh-files { display: flex; flex-direction: column; gap: 2px; max-height: 230px; overflow-y: auto; margin-top: 8px; }
    .dsh-ssh-file-row { display: grid; grid-template-columns: 20px minmax(0, 1fr) 88px 140px; gap: 8px; align-items: center;
      padding: 4px 6px; border-radius: var(--dsw-radius-sm); border: none; background: transparent; color: inherit; font: inherit; font-size: 12px; text-align: left; }
    button.dsh-ssh-file-row { cursor: pointer; }
    @media (hover: hover) {
      button.dsh-ssh-file-row:hover { background: var(--dsw-alias-interactive-bg-hover); }
    }
    button.dsh-ssh-file-row:active { background: var(--dsw-alias-interactive-bg-active); }
    button.dsh-ssh-file-row:focus-visible { outline: none; background: var(--dsw-alias-interactive-bg-hover);
      box-shadow: inset 0 0 0 2px var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); }
    .dsh-ssh-file-row[data-head="true"] { color: var(--dsw-alias-label-secondary); font-size: 11px; border-bottom: 0.5px solid var(--dsw-alias-border-l1); border-radius: 0; }
    /* Deliberate: empty states keep a visible 1px dashed boundary instead of a hairline. */
    .dsh-ssh-empty { border: 1px dashed var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-md); padding: 28px 24px; text-align: center; }
    .dsh-ssh-empty-title { font-size: 14px; line-height: 22px; font-weight: 500; margin-bottom: 6px; }
    .dsh-ssh-empty-text { font-size: 12.5px; color: var(--dsw-alias-label-secondary); max-width: 560px; margin: 0 auto 14px; }
    .dsh-ssh-center { flex: 1 1 auto; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px;
      color: var(--dsw-alias-label-secondary); border: 1px dashed var(--dsw-alias-border-l1); border-radius: var(--dsw-radius-md); padding: 32px; text-align: center; }
    .dsh-ssh-overlay { position: fixed; inset: 0; z-index: 1200; display: flex; align-items: flex-start; justify-content: center;
      padding: 68px 16px 24px; overflow-y: auto; background: var(--dsw-alias-bg-mask-3, rgba(0, 0, 0, 0.42)); }
    .dsh-ssh-modal { width: 520px; max-width: 100%; box-sizing: border-box; border-radius: var(--dsw-radius-lg); padding: 18px 20px 16px;
      border: 0.5px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); box-shadow: 0 18px 48px rgba(0, 0, 0, 0.28); }
    .dsh-ssh-modal-title { font-size: 14px; line-height: 22px; font-weight: 500; margin: 0 0 4px; }
    .dsh-ssh-modal-sub { font-size: 12.5px; color: var(--dsw-alias-label-secondary); margin: 0 0 14px; overflow-wrap: anywhere; }
    .dsh-ssh-modal-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 16px; }
    /* Two-option picker (auth method): a module-fill track with a filled
       selected pill, following the host chip/selector treatment. */
    .dsh-ssh-segment { display: inline-flex; gap: 2px; padding: 2px; border: none; border-radius: var(--dsw-radius-md);
      background: var(--dsw-alias-bg-module-platform, var(--dsw-alias-bg-layer-2)); }
    .dsh-ssh-segment button { border: none; background: transparent; color: var(--dsw-alias-label-secondary);
      font: inherit; font-size: 13px; line-height: 20px; padding: 4px 12px; border-radius: var(--dsw-radius-sm); cursor: pointer;
      transition: background-color 120ms ease, color 120ms ease; }
    @media (hover: hover) {
      .dsh-ssh-segment button:hover:not([data-active="true"]):not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
    }
    .dsh-ssh-segment button[data-active="true"] { background: var(--dsw-alias-button-primary-fill, var(--dsw-alias-brand-primary));
      color: var(--dsw-alias-label-primary-foreground, var(--dsw-alias-bg-base)); font-weight: 500; }
    .dsh-ssh-segment button:focus-visible { outline: none; box-shadow: 0 0 0 2px var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); }
    .dsh-ssh-segment button:disabled { opacity: 0.4; cursor: default; }
    .dsh-ssh-toast { position: fixed; right: 24px; bottom: 24px; z-index: 1300; max-width: 420px; border-radius: var(--dsw-radius-sm); padding: 9px 13px;
      font-size: 12.5px; border: 0.5px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-1); box-shadow: 0 10px 28px rgba(0, 0, 0, 0.22); }
    .dsh-ssh-toast[data-tone="success"] { border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 55%, transparent); }
    .dsh-ssh-toast[data-tone="error"] { border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 55%, transparent); }
    .dsh-ssh-toast[data-tone="warn"] { border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 55%, transparent); }
    @media (prefers-reduced-motion: reduce) {
      .dsh-ssh-server, .dsh-ssh-btn, .dsh-ssh-segment button,
      .dsh-ssh-input, .dsh-ssh-textarea, .dsh-ssh-select { transition: none; }
    }
    @media (max-width: 860px) {
      .dsh-ssh-body { flex-direction: column; }
      .dsh-ssh-list { width: auto; flex: 0 0 auto; max-height: 200px; }
      .dsh-ssh-file-row { grid-template-columns: 20px minmax(0, 1fr) 70px; }
      .dsh-ssh-file-row > :nth-child(4) { display: none; }
    }
`

window.__ModuleLoader__.load({
  id: '@yilv/dsh-ssh-remote',
  meta: () => ({ stylesheets: { 'client.css': { text: () => CSS } } }),
  factory(require) {
    const React = require('react')
    const h = React.createElement

    /** Dictionary namespace and the id shared by the sidebar entry and the main panel. */
    const NS = 'sshRemote'
    const PANEL_ID = 'ssh-remote'
    /** The panel route; the page addresses it relative to its own document. */
    const API_ROUTE = 'api/ssh-remote.api'

    const zh = {
      'panel': '远程服务器',
      'page.title': '远程服务器',
      'page.subtitle': '通过 SSH 管理远程主机；在这里测试连接、执行命令，也可以让智能体直接在对话里操作它们。',
      'action.add': '添加服务器',
      'action.refresh': '刷新',
      'action.edit': '编辑',
      'action.delete': '删除',
      'action.test': '测试连接',
      'action.testing': '连接中…',
      'action.save': '保存',
      'action.saving': '保存中…',
      'action.cancel': '取消',
      'action.run': '执行',
      'action.running': '执行中…',
      'action.clear': '清空',
      'action.forgetHostKey': '重置主机密钥',
      'action.list': '读取目录',
      'action.loading': '读取中…',
      'action.retry': '重试',
      'empty.title': '还没有配置远程服务器',
      'empty.description': '添加一台服务器后，可以在这里测试连接、执行命令、浏览目录，也可以直接让智能体帮你操作它。',
      'empty.tip': '支持私钥与密码两种认证方式；首次连接会自动记录主机密钥，之后密钥变化会被拒绝。',
      'list.title': '服务器',
      'list.empty': '暂无服务器',
      'detail.select': '从左侧选择一台服务器',
      'detail.selectHint': '或者点击「添加服务器」新增一台。',
      'section.connection': '连接',
      'section.command': '运行命令',
      'section.files': '远程文件',
      'field.name': '名称',
      'field.namePlaceholder': '例如：生产 Web',
      'field.host': '主机',
      'field.hostPlaceholder': 'IP 或域名',
      'field.port': '端口',
      'field.username': '用户名',
      'field.auth': '认证方式',
      'field.authKey': '私钥',
      'field.authPassword': '密码',
      'field.keyPath': '私钥路径',
      'field.keyPathPlaceholder': '~/.ssh/id_ed25519',
      'field.passphrase': '私钥口令',
      'field.password': '密码',
      'field.passwordPlaceholder': '输入密码',
      'field.passwordKeep': '留空表示不修改已保存的密码',
      'field.passphraseKeep': '留空表示不修改已保存的口令',
      'field.clearSecret': '删除已保存的密码/口令',
      'field.command': '命令',
      'field.commandPlaceholder': '例如：uptime && df -h',
      'field.path': '目录',
      'field.timeout': '超时',
      'label.fingerprint': '主机密钥',
      'label.auth': '认证',
      'label.endpoint': '地址',
      'label.user': '用户',
      'label.noFingerprint': '尚未记录，首次连接后自动信任',
      'label.hasPassword': '已保存密码',
      'label.noPassword': '未保存密码',
      'label.hasPassphrase': '已保存口令',
      'label.exitCode': '退出码',
      'label.duration': '耗时 {ms} 毫秒',
      'label.truncated': '输出已截断',
      'label.stderr': '错误输出',
      'label.noOutput': '（无输出）',
      'label.latency': '{ms} 毫秒',
      'time.seconds': '{n} 秒',
      'time.minutes': '{n} 分钟',
      'status.ok': '已连接',
      'status.connecting': '正在连接…',
      'status.failed': '连接失败',
      'status.agentTools': '对话中的智能体可以使用 ssh_servers、ssh_exec、ssh_list、ssh_upload、ssh_download 操作这些服务器。',
      'files.empty': '目录为空',
      'files.parent': '..（上级目录）',
      'files.name': '名称',
      'files.size': '大小',
      'files.modified': '修改时间',
      'files.notLoaded': '输入目录后读取文件列表。',
      'files.truncated': '目录条目较多，仅显示前 {count} 项；完整内容请用命令查看。',
      'dialog.addTitle': '添加服务器',
      'dialog.editTitle': '编辑服务器',
      'dialog.deleteTitle': '删除服务器',
      'dialog.deleteBody': '删除「{name}」？同时会删除已保存的密码/口令与主机密钥信任。',
      'dialog.forgetTitle': '重置主机密钥',
      'dialog.forgetBody': '下次连接「{name}」时会重新记录主机密钥。仅在确认服务器确实更换过密钥时这样做。',
      'form.requiredHost': '请填写主机',
      'form.requiredUser': '请填写用户名',
      'form.requiredKeyPath': '请填写私钥路径',
      'form.requiredPassword': '请填写密码',
      'form.badPort': '端口需为 1-65535 的整数',
      'msg.saved': '已保存',
      'msg.removed': '已删除',
      'msg.hostKeyForgotten': '已重置主机密钥，下次连接会重新记录',
      'msg.loadFailed': '无法读取服务器列表',
      'msg.saveFailed': '保存失败',
      'msg.removeFailed': '删除失败',
      'msg.execFailed': '命令执行失败',
      'msg.listFailed': '目录读取失败',
      'msg.removedSecretFailed': '服务器已删除，但保存的密码/口令未能删除（{code}）。可到凭据存储中手动清理。',
      'msg.clearSecretFailed': '服务器已保存，但清除已保存的密码/口令失败（{code}）。',
      'msg.authExpired': '登录状态已失效，请刷新页面后重试',
      'msg.apiUnavailable': '插件接口不可用，请在插件设置中确认「远程服务器」已启用',
      'msg.network': '无法连接本机服务',
      'msg.retryLater': '请重试',
      'msg.errorCode': '错误码：{code}',
    }

    const en = {
      'panel': 'Remote servers',
      'page.title': 'Remote servers',
      'page.subtitle': 'Manage SSH hosts here: test connections, run commands, and let the agent operate them from a conversation.',
      'action.add': 'Add server',
      'action.refresh': 'Refresh',
      'action.edit': 'Edit',
      'action.delete': 'Delete',
      'action.test': 'Test connection',
      'action.testing': 'Connecting…',
      'action.save': 'Save',
      'action.saving': 'Saving…',
      'action.cancel': 'Cancel',
      'action.run': 'Run',
      'action.running': 'Running…',
      'action.clear': 'Clear',
      'action.forgetHostKey': 'Reset host key',
      'action.list': 'List directory',
      'action.loading': 'Loading…',
      'action.retry': 'Retry',
      'empty.title': 'No remote server configured yet',
      'empty.description': 'Add a server to test its connection, run commands, browse directories, and let the agent operate it.',
      'empty.tip': 'Private key and password authentication are supported. The host key is remembered on the first connection and a later change is refused.',
      'list.title': 'Servers',
      'list.empty': 'No servers',
      'detail.select': 'Select a server on the left',
      'detail.selectHint': 'Or add one with "Add server".',
      'section.connection': 'Connection',
      'section.command': 'Run a command',
      'section.files': 'Remote files',
      'field.name': 'Name',
      'field.namePlaceholder': 'e.g. Production web',
      'field.host': 'Host',
      'field.hostPlaceholder': 'IP address or domain',
      'field.port': 'Port',
      'field.username': 'Username',
      'field.auth': 'Authentication',
      'field.authKey': 'Private key',
      'field.authPassword': 'Password',
      'field.keyPath': 'Private key path',
      'field.keyPathPlaceholder': '~/.ssh/id_ed25519',
      'field.passphrase': 'Key passphrase',
      'field.password': 'Password',
      'field.passwordPlaceholder': 'Enter the password',
      'field.passwordKeep': 'Leave empty to keep the saved password',
      'field.passphraseKeep': 'Leave empty to keep the saved passphrase',
      'field.clearSecret': 'Remove the saved password/passphrase',
      'field.command': 'Command',
      'field.commandPlaceholder': 'e.g. uptime && df -h',
      'field.path': 'Directory',
      'field.timeout': 'Timeout',
      'label.fingerprint': 'Host key',
      'label.auth': 'Auth',
      'label.endpoint': 'Address',
      'label.user': 'User',
      'label.noFingerprint': 'Not recorded yet; trusted on the first connection',
      'label.hasPassword': 'Password saved',
      'label.noPassword': 'No password saved',
      'label.hasPassphrase': 'Passphrase saved',
      'label.exitCode': 'Exit code',
      'label.duration': 'Duration {ms} ms',
      'label.truncated': 'Output truncated',
      'label.stderr': 'stderr',
      'label.noOutput': '(no output)',
      'label.latency': '{ms} ms',
      'time.seconds': '{n} s',
      'time.minutes': '{n} min',
      'status.ok': 'Connected',
      'status.connecting': 'Connecting…',
      'status.failed': 'Connection failed',
      'status.agentTools': 'In a conversation the agent can use ssh_servers, ssh_exec, ssh_list, ssh_upload, and ssh_download on these servers.',
      'files.empty': 'The directory is empty',
      'files.parent': '.. (parent directory)',
      'files.name': 'Name',
      'files.size': 'Size',
      'files.modified': 'Modified',
      'files.notLoaded': 'Enter a directory and list its files.',
      'files.truncated': 'The directory has more entries; showing the first {count} only. Use a command for the full listing.',
      'dialog.addTitle': 'Add server',
      'dialog.editTitle': 'Edit server',
      'dialog.deleteTitle': 'Delete server',
      'dialog.deleteBody': 'Delete "{name}"? Its saved password or passphrase and the trusted host key are removed too.',
      'dialog.forgetTitle': 'Reset host key',
      'dialog.forgetBody': 'The next connection to "{name}" records its host key again. Only do this when the server really changed its key.',
      'form.requiredHost': 'Host is required',
      'form.requiredUser': 'Username is required',
      'form.requiredKeyPath': 'Private key path is required',
      'form.requiredPassword': 'Password is required',
      'form.badPort': 'Port must be an integer between 1 and 65535',
      'msg.saved': 'Saved',
      'msg.removed': 'Deleted',
      'msg.hostKeyForgotten': 'Host key reset; the next connection records it again',
      'msg.loadFailed': 'Could not read the server list',
      'msg.saveFailed': 'Could not save',
      'msg.removeFailed': 'Could not delete',
      'msg.execFailed': 'The command failed',
      'msg.listFailed': 'Could not read the directory',
      'msg.removedSecretFailed': 'The server was deleted, but its saved password or passphrase could not be removed ({code}). You can clean it up in the credential store.',
      'msg.clearSecretFailed': 'The server was saved, but clearing its stored password or passphrase failed ({code}).',
      'msg.authExpired': 'The session expired; reload the page and try again',
      'msg.apiUnavailable': 'The plugin route is unavailable; check that "Remote servers" is enabled in plugin settings',
      'msg.network': 'Cannot reach the local service',
      'msg.retryLater': 'Try again',
      'msg.errorCode': 'Error code: {code}',
    }


    /** A one-line API failure with its machine code. */
    function ApiError(code, message) {
      const error = new Error(message)
      error.code = code
      return error
    }

    /**
     * Call one panel action on the Host route.
     * @param {string} action - the action name.
     * @param {object} [payload] - extra fields.
     * @returns {Promise<object>} the success envelope.
     */
    async function request(action, payload) {
      let response
      try {
        response = await fetch(API_ROUTE, {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ action, ...(payload ?? {}) }),
        })
      } catch {
        throw ApiError('NETWORK', 'fetch failed')
      }
      if (response.status === 401 || response.status === 403) throw ApiError('UNAUTHORIZED', `HTTP ${response.status}`)
      if (response.status === 404) throw ApiError('UNAVAILABLE', 'HTTP 404')
      let body
      try {
        body = await response.json()
      } catch {
        throw ApiError('BAD_RESPONSE', `HTTP ${response.status}`)
      }
      if (body !== null && typeof body === 'object' && body.ok === true) return body
      const failure = body !== null && typeof body === 'object' && body.error !== null && typeof body.error === 'object' ? body.error : {}
      throw ApiError(typeof failure.code === 'string' ? failure.code : 'FAILED', typeof failure.message === 'string' ? failure.message : `HTTP ${response.status}`)
    }

    /**
     * Turn one API failure into text for the panel.
     * @param {unknown} error - the failure.
     * @param {(key: string, vars?: object) => string} t - translator.
     * @returns {string} the sentence to show.
     */
    function apiMessage(error, t) {
      const code = error !== null && typeof error === 'object' && typeof error.code === 'string' ? error.code : ''
      if (code === 'UNAUTHORIZED') return t('msg.authExpired')
      if (code === 'UNAVAILABLE') return t('msg.apiUnavailable')
      if (code === 'NETWORK') return t('msg.network')
      const message = error instanceof Error ? error.message : String(error)
      return message === '' ? t('msg.retryLater') : message
    }

    /**
     * Format a byte count.
     * @param {number} bytes - the count.
     * @returns {string} a compact size.
     */
    function formatBytes(bytes) {
      if (!Number.isFinite(bytes) || bytes < 0) return '—'
      if (bytes < 1024) return `${bytes} B`
      if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
      if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
      return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`
    }

    /**
     * Format a modification time.
     * @param {number} epochMs - milliseconds since the epoch.
     * @returns {string} local date and time, or a dash.
     */
    function formatTime(epochMs) {
      if (!Number.isFinite(epochMs) || epochMs <= 0) return '—'
      const date = new Date(epochMs)
      if (Number.isNaN(date.getTime())) return '—'
      const pad = (value) => String(value).padStart(2, '0')
      return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
    }

    /**
     * The host key display form; the middle is elided because the full hash is noise.
     * @param {string} fingerprint - the configured fingerprint.
     * @returns {string} a short label.
     */
    function shortFingerprint(fingerprint) {
      if (typeof fingerprint !== 'string' || fingerprint === '') return ''
      if (fingerprint.length <= 28) return fingerprint
      return `${fingerprint.slice(0, 22)}…${fingerprint.slice(-6)}`
    }

    /** Small inline server glyph, shared by the icon and the empty state. */
    function ServerGlyph({ size = 18 }) {
      return h('svg', {
        viewBox: '0 0 24 24', width: size, height: size, fill: 'none', 'aria-hidden': true, style: { display: 'block' },
      },
      h('rect', { x: 4, y: 4, width: 16, height: 7, rx: 1.6, fill: 'currentColor' }),
      h('rect', { x: 4, y: 13, width: 16, height: 7, rx: 1.6, fill: 'currentColor', opacity: 0.55 }))
    }

    /** A small folder glyph for directory rows. */
    function FolderGlyph({ size = 13 }) {
      return h('svg', { viewBox: '0 0 16 16', width: size, height: size, 'aria-hidden': true, style: { display: 'block', opacity: 0.75 } },
        h('path', { d: 'M1.4 3.2h4.1l1.1 1.5h7.9a.7.7 0 0 1 .7.7v7.6a.7.7 0 0 1-.7.7H1.7a.7.7 0 0 1-.7-.7V3.9a.7.7 0 0 1 .7-.7z', fill: 'currentColor' }))
    }

    /** A small document glyph for file rows. */
    function FileGlyph({ size = 13 }) {
      return h('svg', { viewBox: '0 0 16 16', width: size, height: size, 'aria-hidden': true, style: { display: 'block', opacity: 0.6 } },
        h('path', { d: 'M3.2 1.5h5.6l3.9 3.9v9.1a.6.6 0 0 1-.6.6H3.2a.6.6 0 0 1-.6-.6V2.1a.6.6 0 0 1 .6-.6z', fill: 'currentColor' }))
    }

    /** The left sidebar entry: the sidebar owns the button, label, and selected state. */
    function PanelIcon(props) {
      return h('span', { style: { display: 'inline-flex' } }, h(ServerGlyph, { size: props.size ?? 18 }))
    }

    /** A small button with the panel's shared styles. */
    function Button(props) {
      const { variant, size, children, ...rest } = props
      return h('button', {
        type: 'button',
        className: 'dsh-ssh-btn',
        'data-variant': variant ?? 'default',
        'data-size': size ?? 'md',
        ...rest,
      }, children)
    }

    /** One labelled field row. */
    function Field(props) {
      return h('label', { className: 'dsh-ssh-field' },
        h('span', { className: 'dsh-ssh-field-label' }, props.label),
        props.children,
        props.hint === undefined ? null : h('span', { className: 'dsh-ssh-hint' }, props.hint))
    }

    /** The modal frame shared by the form and the confirmation dialogs. */
    function Modal(props) {
      React.useEffect(() => {
        const onKeyDown = (event) => {
          if (event.key === 'Escape') props.onClose()
        }
        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
      }, [props.onClose])
      return h('div', {
        className: 'dsh-ssh-overlay',
        onMouseDown: (event) => {
          if (event.target === event.currentTarget) props.onClose()
        },
      }, h('div', { className: 'dsh-ssh-modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': props.title },
        h('h2', { className: 'dsh-ssh-modal-title' }, props.title),
        props.subtitle === undefined ? null : h('p', { className: 'dsh-ssh-modal-sub' }, props.subtitle),
        props.children))
    }

    /** A confirmation dialog for a destructive action. */
    function ConfirmDialog(props) {
      const [busy, setBusy] = React.useState(false)
      const [error, setError] = React.useState(null)
      const confirm = async () => {
        setBusy(true)
        setError(null)
        try {
          await props.onConfirm()
        } catch (failure) {
          setError(apiMessage(failure, props.t))
          setBusy(false)
        }
      }
      return h(Modal, { title: props.title, onClose: busy ? () => {} : props.onClose },
        h('p', { className: 'dsh-ssh-modal-sub', style: { marginBottom: 0 } }, props.body),
        error === null ? null : h('div', { className: 'dsh-ssh-banner', style: { marginTop: 12 } }, h('div', { className: 'dsh-ssh-banner-text' }, error)),
        h('div', { className: 'dsh-ssh-modal-actions' },
          h(Button, { onClick: busy ? undefined : props.onClose, disabled: busy }, props.t('action.cancel')),
          h(Button, { variant: props.danger === true ? 'danger' : 'primary', disabled: busy, onClick: confirm }, busy ? '…' : props.confirmLabel)))
    }

    /** The add/edit server form. */
    function ServerFormDialog(props) {
      const t = props.t
      const server = props.server ?? null
      const editing = server !== null
      const [draft, setDraft] = React.useState(() => ({
        id: server?.id,
        name: server?.name ?? '',
        host: server?.host ?? '',
        port: server?.port ?? 22,
        username: server?.username ?? '',
        auth: server?.auth ?? 'key',
        keyPath: server?.keyPath ?? '',
      }))
      const [password, setPassword] = React.useState('')
      const [passphrase, setPassphrase] = React.useState('')
      const [clearSecret, setClearSecret] = React.useState(false)
      const [busy, setBusy] = React.useState(false)
      const [error, setError] = React.useState(null)
      const isKey = draft.auth === 'key'
      const savedPassword = server?.hasPassword === true
      const savedPassphrase = server?.hasPassphrase === true
      const update = (patch) => setDraft((current) => ({ ...current, ...patch }))

      const submit = async () => {
        const trimmedHost = draft.host.trim()
        const trimmedUser = draft.username.trim()
        if (trimmedHost === '') { setError(t('form.requiredHost')); return }
        if (trimmedUser === '') { setError(t('form.requiredUser')); return }
        const port = Number(draft.port)
        if (!Number.isInteger(port) || port < 1 || port > 65535) { setError(t('form.badPort')); return }
        if (isKey && draft.keyPath.trim() === '') { setError(t('form.requiredKeyPath')); return }
        if (!isKey && password === '' && !savedPassword) { setError(t('form.requiredPassword')); return }
        setBusy(true)
        setError(null)
        try {
          const secret = {}
          if (!isKey && password !== '') secret.password = password
          if (isKey && passphrase !== '') secret.passphrase = passphrase
          await props.onSave({
            server: {
              ...(draft.id === undefined ? {} : { id: draft.id }),
              name: draft.name.trim(),
              host: trimmedHost,
              port,
              username: trimmedUser,
              auth: draft.auth,
              ...(isKey ? { keyPath: draft.keyPath.trim() } : {}),
            },
            secret: Object.keys(secret).length > 0 && !clearSecret ? secret : undefined,
            clearSecret,
          })
        } catch (failure) {
          setError(apiMessage(failure, t))
          setBusy(false)
        }
      }

      return h(Modal, { title: editing ? t('dialog.editTitle') : t('dialog.addTitle'), onClose: busy ? () => {} : props.onClose },
        h('div', { className: 'dsh-ssh-field-row' },
          h(Field, { label: t('field.name') },
            h('input', {
              className: 'dsh-ssh-input',
              value: draft.name,
              placeholder: t('field.namePlaceholder'),
              autoFocus: true,
              onChange: (event) => update({ name: event.target.value }),
            }))),
        h('div', { className: 'dsh-ssh-field-row' },
          h(Field, { label: t('field.host') },
            h('input', {
              className: 'dsh-ssh-input',
              value: draft.host,
              placeholder: t('field.hostPlaceholder'),
              spellCheck: false,
              onChange: (event) => update({ host: event.target.value }),
            })),
          h(Field, { label: t('field.port') },
            h('input', {
              className: 'dsh-ssh-input',
              value: draft.port,
              inputMode: 'numeric',
              onChange: (event) => update({ port: event.target.value }),
            }))),
        h('div', { className: 'dsh-ssh-field-row' },
          h(Field, { label: t('field.username') },
            h('input', {
              className: 'dsh-ssh-input',
              value: draft.username,
              spellCheck: false,
              onChange: (event) => update({ username: event.target.value }),
            }))),
        h(Field, { label: t('field.auth') },
          h('div', { className: 'dsh-ssh-segment' },
            h('button', { type: 'button', 'data-active': isKey ? 'true' : 'false', onClick: () => update({ auth: 'key' }) }, t('field.authKey')),
            h('button', { type: 'button', 'data-active': isKey ? 'false' : 'true', onClick: () => update({ auth: 'password' }) }, t('field.authPassword')))),
        isKey
          ? h('div', null,
            h(Field, { label: t('field.keyPath') },
              h('input', {
                className: 'dsh-ssh-input',
                value: draft.keyPath,
                placeholder: t('field.keyPathPlaceholder'),
                spellCheck: false,
                onChange: (event) => update({ keyPath: event.target.value }),
              })),
            h(Field, { label: t('field.passphrase'), hint: editing && savedPassphrase ? t('field.passphraseKeep') : undefined },
              h('input', {
                className: 'dsh-ssh-input',
                type: 'password',
                value: passphrase,
                autoComplete: 'new-password',
                onChange: (event) => setPassphrase(event.target.value),
              })))
          : h('div', null,
            h(Field, { label: t('field.password'), hint: editing && savedPassword ? t('field.passwordKeep') : undefined },
              h('input', {
                className: 'dsh-ssh-input',
                type: 'password',
                value: password,
                placeholder: editing && savedPassword ? t('field.passwordKeep') : t('field.passwordPlaceholder'),
                autoComplete: 'new-password',
                onChange: (event) => setPassword(event.target.value),
              }))),
        editing && (savedPassword || savedPassphrase)
          ? h('label', { className: 'dsh-ssh-hint', style: { display: 'flex', gap: 6, alignItems: 'center', marginBottom: 10 } },
            h('input', { type: 'checkbox', checked: clearSecret, onChange: (event) => setClearSecret(event.target.checked) }),
            t('field.clearSecret'))
          : null,
        error === null ? null : h('div', { className: 'dsh-ssh-banner' }, h('div', { className: 'dsh-ssh-banner-text' }, error)),
        h('div', { className: 'dsh-ssh-modal-actions' },
          h(Button, { disabled: busy, onClick: props.onClose }, t('action.cancel')),
          h(Button, { variant: 'primary', disabled: busy, onClick: submit }, busy ? t('action.saving') : t('action.save'))))
    }

    /** One server row in the left list. */
    function ServerRow(props) {
      const { server, active, tone, testState, t } = props
      return h('button', {
        type: 'button',
        className: 'dsh-ssh-server',
        'data-active': active ? 'true' : 'false',
        onClick: () => props.onSelect(server.id),
      },
      h('div', { className: 'dsh-ssh-server-name' },
        h('span', { className: 'dsh-ssh-dot', 'data-tone': tone }),
        h('span', { className: 'dsh-ssh-server-text' }, server.name)),
      h('div', { className: 'dsh-ssh-server-meta' }, `${server.username}@${server.host}:${server.port}`),
      testState !== undefined && testState !== null && testState.status === 'ok'
        ? h('div', { className: 'dsh-ssh-server-meta', style: { color: 'var(--dsw-alias-state-success-primary)' } },
          `${t('status.ok')} · ${testState.banner ?? ''} · ${t('label.latency', { ms: testState.latencyMs })}`)
        : null)
    }

    /** The connection facts card. */
    function ConnectionCard(props) {
      const { server, t, testState, onTest, onEdit, onDelete, onForgetHostKey } = props
      const testing = testState?.status === 'connecting'
      return h('section', { className: 'dsh-ssh-card' },
        h('div', { className: 'dsh-ssh-card-head' },
          h('div', { className: 'dsh-ssh-card-title' }, h(ServerGlyph, { size: 15 }), server.name),
          h('div', { className: 'dsh-ssh-card-actions' },
            h(Button, { size: 'sm', variant: 'primary', disabled: testing, onClick: () => onTest(server) }, testing ? t('action.testing') : t('action.test')),
            h(Button, { size: 'sm', onClick: () => onEdit(server) }, t('action.edit')),
            h(Button, { size: 'sm', variant: 'danger', onClick: () => onDelete(server) }, t('action.delete')))),
        h('div', { className: 'dsh-ssh-grid' },
          h('span', { className: 'dsh-ssh-grid-label' }, t('label.endpoint')),
          h('span', { className: 'dsh-ssh-grid-value dsh-ssh-mono' }, `${server.host}:${server.port}`),
          h('span', { className: 'dsh-ssh-grid-label' }, t('label.user')),
          h('span', { className: 'dsh-ssh-grid-value' }, server.username),
          h('span', { className: 'dsh-ssh-grid-label' }, t('label.auth')),
          h('span', { className: 'dsh-ssh-grid-value' },
            server.auth === 'key'
              ? `${t('field.authKey')}${server.keyPath ? ` · ${server.keyPath}` : ''}${server.hasPassphrase ? ` · ${t('label.hasPassphrase')}` : ''}`
              : `${t('field.authPassword')} · ${server.hasPassword ? t('label.hasPassword') : t('label.noPassword')}`),
          h('span', { className: 'dsh-ssh-grid-label' }, t('label.fingerprint')),
          h('span', { className: 'dsh-ssh-grid-value dsh-ssh-mono' },
            server.fingerprint === null
              ? t('label.noFingerprint')
              : h('span', { title: server.fingerprint }, shortFingerprint(server.fingerprint)))),
        testState === undefined || testState === null
          ? null
          : h('div', { style: { marginTop: 10 } },
            testState.status === 'ok'
              ? h('div', { className: 'dsh-ssh-chips' },
                h('span', { className: 'dsh-ssh-chip', 'data-tone': 'ok' }, t('status.ok')),
                h('span', null, testState.banner ?? ''),
                h('span', null, t('label.latency', { ms: testState.latencyMs })))
              : testState.status === 'connecting'
                ? h('div', { className: 'dsh-ssh-chips' }, h('span', null, t('status.connecting')))
                : h('div', { className: 'dsh-ssh-banner' },
                  h('div', { className: 'dsh-ssh-banner-text' },
                    h('div', null, testState.message ?? t('status.failed')),
                    testState.code === 'HOST_KEY_MISMATCH'
                      ? h(Button, { size: 'sm', variant: 'danger', style: { marginTop: 8 }, onClick: () => onForgetHostKey(server) }, t('action.forgetHostKey'))
                      : null))))
    }

    /** Panel command timeout choices; the largest equals the Host's maximum. */
    const TIMEOUT_OPTIONS = [15_000, 30_000, 60_000, 120_000, 300_000]

    /**
     * Render one timeout choice for the selector.
     * @param {(key: string, vars?: object) => string} t - translator.
     * @param {number} ms - milliseconds.
     * @returns {string} the localized duration.
     */
    function formatTimeout(t, ms) {
      if (ms % 60_000 === 0) return t('time.minutes', { n: ms / 60_000 })
      return t('time.seconds', { n: Math.round(ms / 1000) })
    }

    /** The command runner card. */
    function CommandCard(props) {
      const { server, t } = props
      const [command, setCommand] = React.useState('')
      const [timeoutMs, setTimeoutMs] = React.useState(60_000)
      const [running, setRunning] = React.useState(false)
      const [result, setResult] = React.useState(null)
      const [failure, setFailure] = React.useState(null)
      const runCommand = async () => {
        if (command.trim() === '' || running) return
        setRunning(true)
        setResult(null)
        setFailure(null)
        try {
          setResult(await request('exec', { id: server.id, command, timeoutMs }))
        } catch (error) {
          setFailure(apiMessage(error, t))
        } finally {
          setRunning(false)
        }
      }
      return h('section', { className: 'dsh-ssh-card' },
        h('div', { className: 'dsh-ssh-card-head' },
          h('div', { className: 'dsh-ssh-card-title' }, t('section.command')),
          h('div', { className: 'dsh-ssh-card-actions' },
            h(Button, { size: 'sm', disabled: running || command.trim() === '', onClick: () => { setCommand(''); setResult(null); setFailure(null) } }, t('action.clear')),
            h(Button, { size: 'sm', variant: 'primary', disabled: running || command.trim() === '', onClick: runCommand }, running ? t('action.running') : t('action.run')))),
        h('textarea', {
          className: 'dsh-ssh-textarea',
          value: command,
          placeholder: t('field.commandPlaceholder'),
          spellCheck: false,
          onChange: (event) => setCommand(event.target.value),
          onKeyDown: (event) => {
            if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
              event.preventDefault()
              runCommand()
            }
          },
        }),
        h('div', { className: 'dsh-ssh-row-actions', style: { marginTop: 8, justifyContent: 'flex-start' } },
          h('label', { className: 'dsh-ssh-hint', style: { display: 'inline-flex', alignItems: 'center', gap: 6 } },
            h('span', null, t('field.timeout')),
            h('select', {
              className: 'dsh-ssh-select',
              style: { width: 108, height: 28, fontSize: 12, paddingRight: 28 },
              value: String(timeoutMs),
              disabled: running,
              'aria-label': t('field.timeout'),
              onChange: (event) => setTimeoutMs(Number(event.target.value)),
            }, TIMEOUT_OPTIONS.map((value) => h('option', { key: value, value: String(value) }, formatTimeout(t, value)))))),
        failure === null ? null : h('div', { className: 'dsh-ssh-banner', style: { marginTop: 10 } }, h('div', { className: 'dsh-ssh-banner-text' }, failure)),
        result === null ? null : h('div', null,
          h('div', { className: 'dsh-ssh-chips' },
            h('span', { className: 'dsh-ssh-chip', 'data-tone': result.exitCode === 0 ? 'ok' : 'error' },
              `${t('label.exitCode')} ${result.exitCode === null ? '—' : result.exitCode}`),
            h('span', null, t('label.duration', { ms: result.durationMs })),
            result.truncated ? h('span', { className: 'dsh-ssh-chip', 'data-tone': 'error' }, t('label.truncated')) : null),
          result.stdout === '' && result.stderr === ''
            ? h('pre', { className: 'dsh-ssh-output' }, t('label.noOutput'))
            : h(React.Fragment, null,
              result.stdout === '' ? null : h('pre', { className: 'dsh-ssh-output' }, result.stdout),
              result.stderr === '' ? null : h(React.Fragment, null,
                h('div', { className: 'dsh-ssh-hint', style: { margin: '8px 0 4px' } }, t('label.stderr')),
                h('pre', { className: 'dsh-ssh-output', 'data-tone': 'error' }, result.stderr)))))
    }

    /** The remote directory card. */
    function FilesCard(props) {
      const { server, t } = props
      const [path, setPath] = React.useState('.')
      const [loading, setLoading] = React.useState(false)
      const [listing, setListing] = React.useState(null)
      const [failure, setFailure] = React.useState(null)
      const loadPath = async (nextPath) => {
        setLoading(true)
        setFailure(null)
        try {
          const body = await request('listDir', { id: server.id, path: nextPath })
          setListing(body)
          setPath(body.path)
        } catch (error) {
          // Drop the previous listing: showing rows that belong to an earlier
          // path while the new request failed would read as current data.
          setListing(null)
          setFailure(apiMessage(error, t))
        } finally {
          setLoading(false)
        }
      }
      const parentOf = (current) => {
        if (current === '/' || current === '.' || current === '') return '/'
        const trimmed = current.replace(/\/+$/, '')
        const index = trimmed.lastIndexOf('/')
        if (index < 0) return '.'
        if (index === 0) return '/'
        return trimmed.slice(0, index)
      }
      const rows = listing === null ? [] : listing.entries
      return h('section', { className: 'dsh-ssh-card' },
        h('div', { className: 'dsh-ssh-card-head' },
          h('div', { className: 'dsh-ssh-card-title' }, t('section.files')),
          h('div', { className: 'dsh-ssh-card-actions' },
            h('input', {
              className: 'dsh-ssh-input',
              style: { width: 260 },
              value: path,
              spellCheck: false,
              onChange: (event) => setPath(event.target.value),
              onKeyDown: (event) => {
                if (event.key === 'Enter') loadPath(path)
              },
            }),
            h(Button, { size: 'sm', disabled: loading, onClick: () => loadPath(path) }, loading ? t('action.loading') : t('action.list')))),
        listing === null
          ? h('div', { className: 'dsh-ssh-hint' }, t('files.notLoaded'))
          : h('div', { className: 'dsh-ssh-files' },
            h('div', { className: 'dsh-ssh-file-row', 'data-head': 'true' },
              h('span'), h('span', null, t('files.name')), h('span', null, t('files.size')), h('span', null, t('files.modified'))),
            h('button', { type: 'button', className: 'dsh-ssh-file-row', onClick: () => loadPath(parentOf(listing.path)) },
              h('span', null, '↩'), h('span', null, t('files.parent')), h('span'), h('span')),
            rows.length === 0
              ? h('div', { className: 'dsh-ssh-hint', style: { padding: '8px 6px' } }, t('files.empty'))
              : rows.map((entry) => entry.type === 'dir'
                ? h('button', {
                  key: entry.path,
                  type: 'button',
                  className: 'dsh-ssh-file-row',
                  onClick: () => loadPath(entry.path),
                },
                h('span', { style: { display: 'flex' } }, h(FolderGlyph)),
                h('span', { className: 'dsh-ssh-server-text' }, `${entry.name}/`),
                h('span', null, '—'),
                h('span', null, formatTime(entry.modified)))
                : h('div', { key: entry.path, className: 'dsh-ssh-file-row' },
                  h('span', { style: { display: 'flex' } }, h(FileGlyph)),
                  h('span', { className: 'dsh-ssh-server-text', title: entry.path }, entry.name),
                  h('span', null, formatBytes(entry.size)),
                  h('span', null, formatTime(entry.modified))))),
        listing !== null && listing.truncated
          ? h('div', { className: 'dsh-ssh-hint', style: { marginTop: 8 } },
            t('files.truncated', { count: listing.truncatedLimit ?? 500 }))
          : null,
        failure === null ? null : h('div', { className: 'dsh-ssh-banner', style: { marginTop: 10 } }, h('div', { className: 'dsh-ssh-banner-text' }, failure)))
    }

    /** The main panel page. */
    function Page(props) {
      const t = props.t
      const [status, setStatus] = React.useState('loading')
      const [servers, setServers] = React.useState([])
      const [loadFailure, setLoadFailure] = React.useState(null)
      const [selectedId, setSelectedId] = React.useState(null)
      const [tests, setTests] = React.useState({})
      const [dialog, setDialog] = React.useState(null)
      const [notice, setNotice] = React.useState(null)
      const alive = React.useRef(true)
      React.useEffect(() => () => { alive.current = false }, [])
      React.useEffect(() => {
        if (notice === null) return undefined
        const timer = setTimeout(() => { if (alive.current) setNotice(null) }, 4200)
        return () => clearTimeout(timer)
      }, [notice])

      const notify = React.useCallback((tone, text) => setNotice({ tone, text, id: Date.now() }), [])

      const load = React.useCallback(async () => {
        try {
          const body = await request('list')
          if (!alive.current) return
          setServers(body.servers)
          setStatus('ready')
          setLoadFailure(null)
          setSelectedId((current) => (
            current !== null && body.servers.some((server) => server.id === current)
              ? current
              : body.servers.length > 0 ? body.servers[0].id : null
          ))
        } catch (error) {
          if (!alive.current) return
          setStatus('error')
          setLoadFailure(error)
        }
      }, [])

      React.useEffect(() => { load() }, [load])

      const selected = servers.find((server) => server.id === selectedId) ?? null

      const testServer = async (server) => {
        setTests((current) => ({ ...current, [server.id]: { status: 'connecting' } }))
        try {
          const body = await request('test', { id: server.id })
          if (!alive.current) return
          setTests((current) => ({ ...current, [server.id]: { status: 'ok', banner: body.banner, latencyMs: body.latencyMs } }))
          load()
        } catch (error) {
          if (!alive.current) return
          setTests((current) => ({
            ...current,
            [server.id]: { status: 'error', message: apiMessage(error, t), code: error?.code },
          }))
        }
      }

      const saveServer = async (payload) => {
        const body = await request('save', payload)
        if (!alive.current) return
        setDialog(null)
        setSelectedId(body.server.id)
        notify(body.secretFailure === undefined ? 'success' : 'warn',
          body.secretFailure === undefined
            ? t('msg.saved')
            : t('msg.clearSecretFailed', { code: body.secretFailure.code ?? 'FAILED' }))
        load()
      }

      const removeServer = async (server) => {
        try {
          const body = await request('remove', { id: server.id })
          if (!alive.current) return
          setDialog(null)
          // A failed credential removal is not a failed deletion: the server is
          // gone, so report the surviving secret instead of a plain success.
          notify(body.secretFailure === undefined ? 'success' : 'warn',
            body.secretFailure === undefined
              ? t('msg.removed')
              : t('msg.removedSecretFailed', { code: body.secretFailure.code ?? 'FAILED' }))
          load()
        } catch (error) {
          notify('error', apiMessage(error, t))
          throw error
        }
      }

      const forgetHostKey = async (server) => {
        try {
          await request('forgetHostKey', { id: server.id })
          if (!alive.current) return
          setDialog(null)
          notify('success', t('msg.hostKeyForgotten'))
          load()
        } catch (error) {
          notify('error', apiMessage(error, t))
          throw error
        }
      }

      const toneOf = (server) => {
        const test = tests[server.id]
        if (test === undefined || test === null) return undefined
        if (test.status === 'connecting') return 'busy'
        if (test.status === 'ok') return 'ok'
        return 'error'
      }

      return h('div', { className: 'dsh-ssh-root' },
        h('header', { className: 'dsh-ssh-header' },
          h('div', null,
            h('h1', { className: 'dsh-ssh-title' }, t('page.title')),
            h('p', { className: 'dsh-ssh-subtitle' }, t('page.subtitle'))),
          h('div', { className: 'dsh-ssh-header-actions' },
            h(Button, { size: 'sm', disabled: status === 'loading', onClick: () => { setStatus('loading'); load() } }, t('action.refresh')),
            h(Button, { size: 'sm', variant: 'primary', onClick: () => setDialog({ kind: 'form', server: null }) }, t('action.add')))),
        status === 'error'
          ? h('div', { className: 'dsh-ssh-banner' },
            h('div', { className: 'dsh-ssh-banner-text' },
              h('div', null, `${t('msg.loadFailed')}：${apiMessage(loadFailure, t)}`),
              h(Button, { size: 'sm', style: { marginTop: 8 }, onClick: () => { setStatus('loading'); load() } }, t('action.retry'))))
          : null,
        status === 'loading' && servers.length === 0
          ? h('div', { className: 'dsh-ssh-center' }, '…')
          : servers.length === 0
            ? h('div', { className: 'dsh-ssh-empty' },
              h('div', { style: { display: 'flex', justifyContent: 'center', marginBottom: 10, color: 'var(--dsw-alias-label-secondary)' } }, h(ServerGlyph, { size: 30 })),
              h('div', { className: 'dsh-ssh-empty-title' }, t('empty.title')),
              h('p', { className: 'dsh-ssh-empty-text' }, t('empty.description')),
              h('div', { className: 'dsh-ssh-row-actions', style: { justifyContent: 'center', marginBottom: 12 } },
                h(Button, { variant: 'primary', onClick: () => setDialog({ kind: 'form', server: null }) }, t('action.add'))),
              h('div', { className: 'dsh-ssh-hint', style: { maxWidth: 560, margin: '0 auto' } }, t('empty.tip')))
            : h('div', { className: 'dsh-ssh-body' },
              h('aside', { className: 'dsh-ssh-list' },
                h('div', { className: 'dsh-ssh-list-label' }, `${t('list.title')} · ${servers.length}`),
                servers.map((server) => h(ServerRow, {
                  key: server.id,
                  server,
                  active: server.id === selectedId,
                  tone: toneOf(server),
                  testState: tests[server.id],
                  t,
                  onSelect: setSelectedId,
                }))),
              selected === null
                ? h('div', { className: 'dsh-ssh-center' },
                  h('div', { className: 'dsh-ssh-empty-title' }, t('detail.select')),
                  h('div', { className: 'dsh-ssh-hint' }, t('detail.selectHint')))
                : h('section', { className: 'dsh-ssh-detail' },
                  h(ConnectionCard, {
                    server: selected,
                    t,
                    testState: tests[selected.id],
                    onTest: testServer,
                    onEdit: (server) => setDialog({ kind: 'form', server }),
                    onDelete: (server) => setDialog({ kind: 'delete', server }),
                    onForgetHostKey: (server) => setDialog({ kind: 'forget', server }),
                  }),
                  h(CommandCard, { key: `command:${selected.id}`, server: selected, t }),
                  h(FilesCard, { key: `files:${selected.id}`, server: selected, t }),
                  h('div', { className: 'dsh-ssh-hint' }, t('status.agentTools')))),
        dialog === null ? null : dialog.kind === 'form'
          ? h(ServerFormDialog, {
            server: dialog.server,
            t,
            onClose: () => setDialog(null),
            onSave: saveServer,
          })
          : dialog.kind === 'delete'
            ? h(ConfirmDialog, {
              title: t('dialog.deleteTitle'),
              body: t('dialog.deleteBody', { name: dialog.server.name }),
              confirmLabel: t('action.delete'),
              danger: true,
              t,
              onClose: () => setDialog(null),
              onConfirm: () => removeServer(dialog.server),
            })
            : h(ConfirmDialog, {
              title: t('dialog.forgetTitle'),
              body: t('dialog.forgetBody', { name: dialog.server.name }),
              confirmLabel: t('action.forgetHostKey'),
              danger: true,
              t,
              onClose: () => setDialog(null),
              onConfirm: () => forgetHostKey(dialog.server),
            }),
        notice === null ? null : h('div', { className: 'dsh-ssh-toast', 'data-tone': notice.tone, role: 'status' }, notice.text))
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'ssh-remote: dictionaries')
        const t = ctx.locale.bind(NS)
        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
          locale: NS,
          inject: () => ({ t }),
        }, Page))
        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 20,
          label: () => t('panel'),
          locale: NS,
        }, PanelIcon))
      },
    }
  },
})
}
