/* Feeds the unchanged Cusana mail page from Slate's existing Gmail routes. Workspace Pro adds this script to
 * that frame only. Real mail is held in memory: no second mail store, sign-in or sync. What shows depends on the
 * permissions Google granted. Anything Gmail has no service for (assign, snooze, status, notes) stays off.
 * Cusana's own variables and functions are page globals, which is how they are reached here. */
(function () {
  'use strict';
  /* global state, saveAll, renderAll, switchTab, triggerRefresh, executeSend, isExternal, logEmailEvent, selectedEmailId, bulkIds, currentScope, currentTab, searchQuery, composerMode, recipients, attachments, matchesScope, getFilteredEmails, renderReader, renderEmailList, renderAttachments, renderRecipientChips, setComposerMode, selectEmail, handleSearch, handleDrop, onRealFilePicked, addMockAttachment, toggleRead, archiveWithUndo, toggleLabelOnEmail, runBulk, clearBulk, sanitizeEmailHtml, htmlToPlainText, escapeHtml, makeInitials, showToast, showUndoToast, closeModal */
  const SCOPE = (name) => 'https://www.googleapis.com/auth/gmail.' + name;
  const FULL = 'https://mail.google.com/';
  const GRANTS = {
    read: [SCOPE('readonly'), SCOPE('modify'), FULL],
    send: [SCOPE('send'), SCOPE('compose'), SCOPE('modify'), FULL],
    draft: [SCOPE('compose'), SCOPE('modify'), FULL],
    modify: [SCOPE('modify'), FULL],
  };
  const OPERATIONS = ['messages.list', 'messages.get', 'messages.send', 'messages.modify', 'messages.trash', 'messages.untrash',
    'messages.attachments.get', 'drafts.list', 'drafts.get', 'drafts.create', 'drafts.update', 'drafts.delete', 'labels.list'].map((op) => 'gmail.users.' + op);
  // Folders are read the first time their tab is opened, then again on refresh.
  const FOLDERS = {
    open: { labelIds: 'INBOX' }, sent: { labelIds: 'SENT' }, drafts: {}, starred: { labelIds: 'STARRED' },
    spam: { labelIds: 'SPAM', includeSpamTrash: true }, trash: { labelIds: 'TRASH', includeSpamTrash: true },
    archive: { q: '-in:inbox -in:sent -in:drafts -in:spam -in:trash' }, search: {},
  };
  const MAX_ATTACH = 2.5 * 1024 * 1024; // the server takes request bodies up to 5 MB, and encoding nearly doubles a file
  const request = window.fetch.bind(window);
  const approvals = new Set();
  const loaded = new Set(['open']);
  const pages = {}; // folder -> { accountId: nextPageToken }
  let accounts = [], real = false, nextId = 1, nextFile = 1, searchText = '', queue = Promise.resolve(), composing = null;
  const can = { send: false, draft: false, modify: false };

  // This frame may reach the Google status and the mail operations, and nothing else.
  window.fetch = (input, options) => {
    const url = new URL(typeof input === 'string' ? input : input.url, location.href);
    let allowed = url.pathname === '/api/google/status';
    if (url.pathname === '/api/google/prod/op') {
      try { const body = JSON.parse(options.body); allowed = body.serviceId === 'gmail' && OPERATIONS.includes(body.operationId); } catch (e) { allowed = false; }
    }
    const decide = url.pathname.match(/^\/api\/openclaw\/approvals\/([^/]+)\/decide$/);
    if (decide) allowed = approvals.has(decodeURIComponent(decide[1]));
    return allowed && url.origin === location.origin ? request(input, options) : Promise.reject(new TypeError('This mail view may only use the Google mail routes.'));
  };

  const post = async (path, body) => {
    const response = await window.fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    return { status: response.status, json: await response.json().catch(() => ({})) };
  };
  const failure = (reply) => new Error(reply.json.error || reply.json.result?.error || `Mail request failed (${reply.status}).`);
  const operation = (accountId, name, params, body, approvalId) =>
    post('/api/google/prod/op', { serviceId: 'gmail', operationId: 'gmail.users.' + name, params: { userId: 'me', ...params }, body, accountId, approvalId: approvalId || null });
  const read = async (accountId, name, params) => {
    const reply = await operation(accountId, name, params);
    if (!reply.json.ok) throw failure(reply);
    return reply.json.result?.data ?? reply.json.result;
  };
  // Pressing the button is the approval, as in Slate Workspace's own mail.
  async function write(accountId, name, params, body) {
    let reply = await operation(accountId, name, params, body);
    if (reply.status === 202 && reply.json.approvalId) {
      const id = reply.json.approvalId;
      approvals.add(id);
      const decided = await post(`/api/openclaw/approvals/${encodeURIComponent(id)}/decide`, { decision: 'APPROVE_ONCE' });
      if (decided.status >= 400) throw failure(decided);
      reply = await operation(accountId, name, params, body, id);
    }
    if (!reply.json.ok) throw failure(reply);
    return reply.json.result?.data ?? reply.json.result;
  }
  const attempt = async (what, run) => {
    try { await run(); return true; } catch (error) { showToast(`${what}: ${error.message}`); return false; }
  };

  // --- what the page says about itself ---
  const banner = document.createElement('div');
  banner.id = 'swpMailState';
  banner.setAttribute('role', 'status');
  banner.style.cssText = 'padding:6px 14px;font-size:12px;background:#fef3c7;color:#78350f;border-bottom:1px solid #fcd34d;';
  document.querySelector('.main-area').prepend(banner);
  function say(text, retry) {
    banner.textContent = text + ' ';
    if (!retry) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Retry';
    button.style.cssText = 'text-decoration:underline;font-weight:700;';
    button.addEventListener('click', load);
    banner.append(button);
  }

  // Parts of the page that describe the sample business, or act on things Gmail does not have.
  const style = document.createElement('style');
  const hidden = (list) => list.map((selector) => 'body.swp-real ' + selector).join(',') + '{display:none !important}';
  style.textContent = hidden(['#crmPanel', '#crmToggleBtn', '#groupContextBar', '#spfPop', 'button[onclick*="spfPop"]', '[data-nav="Notifications"] .badge', '[data-swp-sample]',
    '.tab-btn[data-tab="pending"]', '.tab-btn[data-tab="snoozed"]', '.tab-btn[data-tab="resolved"]', '#readerHead select', 'button[onclick*="snoozePop"]', 'button[onclick^="snoozeEmail"]',
    '[data-cmode="note"]', '#draftStatusEl', '#replySchedBtn', 'button[onclick="runBulk(\'assign\')"]', 'button[onclick="runBulk(\'snooze\')"]', 'button[onclick="runBulk(\'label\')"]', 'button[onclick="runBulk(\'resolve\')"]'])
    + 'body.swp-real:not(.swp-compose) #composerDock,body.swp-real:not(.swp-compose) #reopenBar{display:none !important}'
    + 'body.swp-real:not(.swp-modify) .row-actions,body.swp-real:not(.swp-modify) .row-chk-wrap,body.swp-real:not(.swp-modify) #bulkBar{display:none !important}'
    + 'body.swp-real .tab-btn{flex:0 0 auto}';
  document.head.append(style);

  // --- switching controls off ---
  const ALWAYS = '#swpMailState *, #toastHost *, #searchInput, button[title="Refresh"], button[onclick="toggleDarkMode()"], .mobile-only, [onclick^="selectEmail"], .tab-btn, [onclick^="switchTab"], [onclick^="setAccountScope"], #swpFiles button, #swpMore';
  const NEW = 'button[onclick="openNewMessageModal()"], #newToInput, #newSubjectInput, #newEditor, #newToolbar *, button[onclick="addMockAttachment(\'new\')"], button[onclick="attemptSend(\'new\')"], [onclick*="closeModal"], #guardrailModal *, .chip button';
  const COMPOSE = '#composerDock [data-cmode]:not([data-cmode="note"]), #replyToInput, #replyCcInput, #replyBccInput, #replyEditor, #replyToolbar *, #replyLinkBar *, [onclick*="replyCcWrap"], button[onclick="addMockAttachment(\'reply\')"], #replyFileInput, .chip button, [onclick^="hideReplyComposer"], [onclick^="showReplyComposer"], [onclick^="toggleExpandComposer"]';
  const MODIFY = '[onclick^="archiveWithUndo"], [onclick^="toggleRead"], [onclick*="labelPop"], #labelPop input, .row-chk-wrap input, #selectAllChk, [onclick^="runBulk"], [onclick^="clearBulk"], [onchange^="toggleSelectAll"], #swpActions button';
  const SENDING = 'button[onclick^="attemptSend"], #replySchedBtn';
  const allowedNow = (control) => control.matches(ALWAYS)
    || (can.send && (control.matches(NEW) || control.matches(COMPOSE) || control.matches('#replySendBtn')))
    || (can.draft && (control.matches(COMPOSE) || control.matches('#swpSaveDraft, #swpActions button')))
    || (can.modify && control.matches(MODIFY));
  function gate() {
    addressed();
    extras();
    document.querySelectorAll('button, select, input, textarea, [onclick], [onchange]').forEach((control) => {
      const off = real ? !allowedNow(control) : control.matches(SENDING + ', button[title="Refresh"]');
      if (!off && !control.dataset.swpOff) return;
      if ('disabled' in control) control.disabled = off;
      control.style.pointerEvents = off ? 'none' : '';
      control.style.opacity = off ? '0.45' : '';
      if (off) control.dataset.swpOff = '1';
      else delete control.dataset.swpOff;
    });
  }
  let queued = false;
  new MutationObserver(() => {
    if (queued) return;
    queued = true;
    queueMicrotask(() => { queued = false; gate(); });
  }).observe(document.body, { childList: true, subtree: true });
  // Cusana's single-key shortcuts act on controls that may be off.
  window.addEventListener('keydown', (e) => {
    if (!real || e.key === 'Escape') return;
    const typing = e.target.closest && e.target.closest('input, textarea, select, [contenteditable="true"]');
    if (!typing || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) e.stopImmediatePropagation();
  }, true);

  // --- Gmail message to Cusana thread ---
  const header = (message, name) => (message.payload?.headers || []).find((h) => h.name.toLowerCase() === name)?.value || '';
  const bytesFrom = (data) => Uint8Array.from(atob(String(data || '').replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
  const decode = (data) => new TextDecoder().decode(bytesFrom(data));
  const parts = (part) => (part ? [part, ...(part.parts || []).flatMap(parts)] : []);
  const VALID = /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/;
  const addresses = (list) => (String(list || '').match(/(?:"(?:\\.|[^"\\])*"|[^,"])+/g) || [])
    .map((part) => ((part.match(/<([^<>]*)>/) || [])[1] || part).trim()).filter((a) => VALID.test(a));
  // Sender-supplied markup keeps its words and safe links only, so it cannot load anything or cover the page.
  function clean(html) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    doc.querySelectorAll('script, style, iframe, object, embed, img, svg, form, input, button, link, meta, video, audio').forEach((node) => node.remove());
    const safe = new DOMParser().parseFromString(sanitizeEmailHtml(doc.body.innerHTML), 'text/html');
    safe.body.querySelectorAll('*').forEach((node) => [...node.attributes].forEach((a) => {
      if (!(node.tagName === 'A' && a.name === 'href' && /^(https?:|mailto:)/i.test(a.value.trim()))) node.removeAttribute(a.name);
    }));
    safe.body.querySelectorAll('a').forEach((a) => { a.target = '_blank'; a.rel = 'noopener noreferrer'; });
    return safe.body.innerHTML;
  }
  const when = (time) => new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short' }).format(time).replace(',', '')
    + ', ' + new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' }).format(time);
  const userLabels = (ids) => (ids || []).filter((id) => state.labels.some((l) => l.id === id));
  function thread(message, folder, account, draftId) {
    const from = header(message, 'from');
    const address = (from.match(/<([^<>]*)>\s*$/) || [])[1] || from.trim();
    const name = from.replace(/<[^<>]*>\s*$/, '').replace(/^"|"$/g, '').trim() || address;
    const all = parts(message.payload);
    const html = all.find((p) => p.mimeType === 'text/html' && !p.filename && p.body?.data) || all.find((p) => p.mimeType === 'text/html' && p.body?.data);
    const plain = all.find((p) => p.mimeType === 'text/plain' && p.body?.data);
    const files = all.filter((p) => p.filename && p.body?.attachmentId)
      .map((p) => ({ id: p.body.attachmentId, name: p.filename, size: p.body.size || 0 }));
    const body = html ? clean(decode(html.body.data)) : escapeHtml(plain ? decode(plain.body.data) : message.snippet || '').replace(/\n/g, '<br>');
    const time = new Date(Number(message.internalDate) || Date.now());
    const initials = (name.match(/[\p{L}\p{N}]+/gu) || ['?']).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
    const outgoing = folder === 'sent' || folder === 'drafts';
    const to = header(message, 'to');
    const labelIds = message.labelIds || [];
    return {
      id: nextId++, gmailId: message.id, threadId: message.threadId || '', draftId: draftId || '', files, labelIds,
      head: { from: address, replyTo: header(message, 'reply-to'), to, cc: header(message, 'cc'), bcc: header(message, 'bcc'), messageId: header(message, 'message-id'), references: header(message, 'references'), subject: header(message, 'subject') },
      accountId: account.id, status: folder, unread: labelIds.includes('UNREAD'), archived: false,
      to: outgoing ? to || '(no recipient yet)' : '',
      sender: outgoing ? `To: ${to.replace(/\s*<[^<>]*>/g, '') || '(no recipient yet)'}` : name, email: outgoing ? '' : address,
      company: '', title: '', location: '', dealStage: '', ltv: '', avatar: makeInitials(initials, '#DBEAFE', '#1D4ED8'),
      subject: header(message, 'subject') || '(No Subject)', time: when(time), sortTs: time.getTime(), slaState: 'ok', slaText: '',
      assignedTo: '', labels: userLabels(labelIds), presence: null, typing: false, attachments: [],
      messages: [{ id: message.id, fromName: name, fromEmail: address, time: when(time), isSent: false, html: body, plainText: message.snippet || htmlToPlainText(body) }],
      timeline: [], draftHtml: folder === 'drafts' ? body : ''
    };
  }
  const selected = () => (real ? state.emails.find((e) => e.id === selectedEmailId) : null);

  // Sent mail and drafts are addressed to someone else; the page's header would name this account.
  function addressed() {
    const open = selected();
    if (!open || !open.to) return;
    const line = [...document.querySelectorAll('#readerHead div')].find((d) => !d.children.length && d.textContent.startsWith('To: '));
    const text = `To: ${open.to} · ${open.time}`;
    if (line && line.textContent !== text) line.textContent = text;
  }

  // --- what this script adds to the page: actions, attachments, Load more, Save draft ---
  const safeName = (name) => name.replace(/[\u0000-\u001f\\/:*?"<>|\u202a-\u202e\u2066-\u2069]+/g, '_').replace(/^[._\s]+/, '') || 'attachment';
  async function save(email, file) {
    await attempt('Not downloaded', async () => {
      const data = await read(email.accountId, 'messages.attachments.get', { messageId: email.gmailId, id: file.id });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([bytesFrom(data.data)], { type: 'application/octet-stream' }));
      link.download = safeName(file.name);
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    });
  }
  const button = (text, run, id) => {
    const made = document.createElement('button');
    made.type = 'button';
    made.className = 'btn-secondary';
    made.textContent = text;
    if (id) made.id = id;
    made.addEventListener('click', run);
    return made;
  };
  // Adds a strip under the message once, and replaces it when what it describes changes.
  function strip(id, key, place, build) {
    const shown = document.getElementById(id);
    if (shown && shown.dataset.key === key) return;
    shown?.remove();
    const reader = document.getElementById('readerInner');
    if (!key || !reader) return;
    const made = document.createElement('div');
    made.id = id;
    made.dataset.key = key;
    made.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin:8px 0;';
    build(made);
    reader[place](made);
  }
  function actionsFor(email) {
    const has = (label) => email.labelIds.includes(label);
    if (email.draftId) return can.draft ? [['Discard draft', () => discard(email)]] : [];
    if (!can.modify) return [];
    if (has('TRASH')) return [['Restore from Trash', () => bin(email, false)]];
    return [
      [has('STARRED') ? 'Unstar' : 'Star', () => modify(email, has('STARRED') ? [] : ['STARRED'], has('STARRED') ? ['STARRED'] : [])],
      ['Mark unread', () => modify(email, ['UNREAD'], [])],
      [has('SPAM') ? 'Not spam' : 'Report spam', () => modify(email, has('SPAM') ? ['INBOX'] : ['SPAM'], has('SPAM') ? ['SPAM'] : ['INBOX'])],
      ['Move to Trash', () => bin(email, true)],
    ];
  }
  function extras() {
    const open = selected();
    const actions = open ? actionsFor(open) : [];
    strip('swpActions', actions.length ? open.id + actions.map((a) => a[0]).join() : '', 'prepend', (box) => actions.forEach(([text, run]) => box.append(button(text, run))));
    strip('swpFiles', open?.files.length ? String(open.id) : '', 'append', (box) => open.files.forEach((file) =>
      box.append(button(`📎 ${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB)`, () => save(open, file)))));
    const list = document.getElementById('emailListEl');
    const more = real && Object.values(pages[currentTab] || {}).some(Boolean);
    const shown = document.getElementById('swpMore');
    if (!more) shown?.remove();
    else if (!shown && list) {
      const next = button('Load more', () => loadMore(currentTab), 'swpMore');
      next.style.cssText = 'display:block;margin:10px auto;';
      list.append(next);
    }
    const send = document.getElementById('replySendBtn');
    if (real && can.draft && send && !document.getElementById('swpSaveDraft')) send.parentElement.after(button('Save draft', saveDraft, 'swpSaveDraft'));
  }

  // --- reading folders ---
  async function fetchFolder(folder, account, token) {
    const drafts = folder === 'drafts';
    const spec = folder === 'search' ? { q: searchText } : FOLDERS[folder];
    const list = await read(account.id, drafts ? 'drafts.list' : 'messages.list', { maxResults: 15, ...spec, ...(token ? { pageToken: token } : {}) });
    pages[folder] = { ...pages[folder], [account.id]: list.nextPageToken || null };
    const ids = (drafts ? list.drafts : list.messages) || [];
    const emails = [];
    // A few at a time, to stay inside Gmail's per-user limit.
    for (let i = 0; i < ids.length; i += 4) {
      emails.push(...await Promise.all(ids.slice(i, i + 4).map(async (item) => (drafts
        ? thread((await read(account.id, 'drafts.get', { id: item.id, format: 'full' })).message, folder, account, item.id)
        : thread(await read(account.id, 'messages.get', { id: item.id, format: 'full' }), folder, account)))));
    }
    return emails;
  }
  const fetchAll = async (folder) => (await Promise.all(accounts.map((account) => fetchFolder(folder, account)))).flat();
  // One read of the mailbox at a time, so a quick second click is not dropped.
  const inTurn = (what, run) => {
    queue = queue.then(async () => {
      try {
        await run();
        renderAll();
        gate();
        summary();
      } catch (error) {
        say(`${what}: ${error.message}`, true);
      }
    });
    return queue;
  };
  const drop = (folder) => { state.emails = state.emails.filter((e) => e.status !== folder); };
  // Forget a folder so the next visit reads it again.
  function stale(...folders) {
    folders.filter((folder) => folder !== 'open').forEach((folder) => { drop(folder); loaded.delete(folder); delete pages[folder]; });
  }
  const openFolder = (folder) => inTurn('Mail could not be loaded', async () => {
    if (loaded.has(folder)) return;
    say(`Loading ${folder}…`);
    const emails = await fetchAll(folder);
    drop(folder);
    state.emails.push(...emails);
    loaded.add(folder);
  });
  const loadMore = (folder) => inTurn('More mail could not be loaded', async () => {
    const next = accounts.filter((account) => pages[folder]?.[account.id]);
    for (const account of next) state.emails.push(...await fetchFolder(folder, account, pages[folder][account.id]));
  });

  // --- changing mail ---
  const BELONGS = { open: 'INBOX', sent: 'SENT', starred: 'STARRED', spam: 'SPAM', trash: 'TRASH' };
  function relabel(gmailId, add, remove) {
    state.emails.filter((e) => e.gmailId === gmailId).forEach((e) => {
      e.labelIds = [...new Set([...e.labelIds.filter((l) => !remove.includes(l)), ...add])];
      e.unread = e.labelIds.includes('UNREAD');
      e.labels = userLabels(e.labelIds);
    });
    const moved = [...add, ...remove].some((l) => ['INBOX', 'SPAM', 'TRASH', 'STARRED'].includes(l));
    if (!moved) return;
    // Take it out of every list it no longer belongs to, and reread the lists it may have joined.
    state.emails = state.emails.filter((e) => e.gmailId !== gmailId || !(BELONGS[e.status] && remove.includes(BELONGS[e.status]))
      && !(e.status === 'archive' && add.includes('INBOX')) && !(add.includes('SPAM') && e.status !== 'search') && !(add.includes('TRASH')));
    Object.entries(BELONGS).filter(([, label]) => add.includes(label)).forEach(([folder]) => stale(folder));
    if (remove.includes('INBOX')) stale('archive');
  }
  function refreshView() {
    if (!state.emails.some((e) => e.id === selectedEmailId)) selectedEmailId = null;
    renderAll();
    gate();
    if (currentTab !== 'open' && !loaded.has(currentTab) && FOLDERS[currentTab]) openFolder(currentTab);
    if (currentTab === 'open' && !state.emails.some((e) => e.status === 'open')) renderEmailList();
  }
  async function modify(email, add, remove) {
    const done = await attempt('Gmail was not changed', () => write(email.accountId, 'messages.modify', { id: email.gmailId }, { addLabelIds: add, removeLabelIds: remove }));
    if (done) relabel(email.gmailId, add, remove);
    // Mail moved back to the inbox has to be read again.
    if (done && add.includes('INBOX') && !state.emails.some((e) => e.gmailId === email.gmailId && e.status === 'open')) await load();
    refreshView();
    return done;
  }
  async function bin(email, away) {
    const done = await attempt('Gmail was not changed', () => write(email.accountId, away ? 'messages.trash' : 'messages.untrash', { id: email.gmailId }));
    if (!done) return;
    if (away) relabel(email.gmailId, ['TRASH'], ['INBOX']);
    else { relabel(email.gmailId, [], ['TRASH']); stale('archive'); await load(); }
    refreshView();
    if (away) showUndoToast('Moved to Trash', 5, () => bin(email, false));
  }
  async function discard(email) {
    if (!window.confirm('Discard this draft? Gmail deletes it permanently.')) return;
    if (!await attempt('Draft not discarded', () => write(email.accountId, 'drafts.delete', { id: email.draftId }))) return;
    state.emails = state.emails.filter((e) => e.draftId !== email.draftId);
    refreshView();
    showToast('Draft discarded.');
  }

  // --- writing mail ---
  const base64 = (bytes) => {
    let text = '';
    for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768));
    return btoa(text);
  };
  const utf8 = (text) => new TextEncoder().encode(text);
  const word = (text) => `=?utf-8?B?${base64(utf8(text))}?=`;
  const oneLine = (text) => String(text || '').replace(/[\r\n]+/g, ' ').trim();
  async function compose(mail) {
    const files = await Promise.all(mail.files.map(async (file) => ({
      name: file.name,
      data: file.bytes || bytesFrom((await read(mail.accountId, 'messages.attachments.get', { messageId: file.from.messageId, id: file.from.id })).data),
    })));
    if (files.reduce((sum, f) => sum + f.data.length, 0) > MAX_ATTACH) throw new Error('Attachments are over 2.5 MB together.');
    const lines = [['To', mail.to], ['Cc', mail.cc], ['Bcc', mail.bcc]].filter(([, list]) => list.length).map(([name, list]) => `${name}: ${list.join(', ')}`);
    lines.push(`Subject: ${word(oneLine(mail.subject))}`, 'MIME-Version: 1.0');
    if (mail.inReplyTo) lines.push(`In-Reply-To: ${oneLine(mail.inReplyTo)}`, `References: ${oneLine(`${mail.references || ''} ${mail.inReplyTo}`)}`);
    if (!files.length) lines.push('Content-Type: text/html; charset=utf-8', '', mail.html);
    else {
      const edge = 'swp_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
      lines.push(`Content-Type: multipart/mixed; boundary="${edge}"`, '', `--${edge}`, 'Content-Type: text/html; charset=utf-8', '', mail.html);
      files.forEach((file) => {
        const name = safeName(file.name);
        lines.push(`--${edge}`, 'Content-Type: application/octet-stream', 'Content-Transfer-Encoding: base64',
          `Content-Disposition: attachment; filename="${name.replace(/[^\x20-\x7e]/g, '_')}"; filename*=UTF-8''${encodeURIComponent(name)}`, '', base64(file.data).replace(/.{76}/g, '$&\r\n'));
      });
      lines.push(`--${edge}--`);
    }
    return base64(utf8(lines.join('\r\n'))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  const prefixed = (mark, subject) => (new RegExp(`^${mark}:`, 'i').test(subject) ? subject : `${mark}: ${subject}`.trim());
  // What is in the reply box now, as one message.
  function replyMail(email) {
    ['to', 'cc', 'bcc'].forEach((kind) => {
      const input = document.getElementById(`reply${kind[0].toUpperCase()}${kind.slice(1)}Input`);
      const typed = input?.value.trim();
      if (typed) { recipients.reply[kind].push(typed); input.value = ''; }
    });
    renderRecipientChips('reply');
    const mode = composerMode;
    const draft = Boolean(email.draftId);
    const answering = !draft && mode !== 'forward';
    return {
      accountId: email.accountId, threadId: mode === 'forward' && !draft ? '' : email.threadId,
      to: [...recipients.reply.to], cc: [...recipients.reply.cc], bcc: [...recipients.reply.bcc],
      subject: draft ? email.head.subject : prefixed(mode === 'forward' ? 'Fwd' : 'Re', email.head.subject),
      inReplyTo: answering ? email.head.messageId : '', references: answering ? email.head.references : '',
      html: sanitizeEmailHtml(document.getElementById('replyEditor').innerHTML), files: [...attachments.reply],
    };
  }
  const badAddress = (mail) => [...mail.to, ...mail.cc, ...mail.bcc].find((a) => !VALID.test(a));
  const message = async (mail) => ({ raw: await compose(mail), ...(mail.threadId ? { threadId: mail.threadId } : {}) });
  async function saveDraft() {
    const email = selected();
    if (!email || !can.draft) return;
    const mail = replyMail(email);
    if (badAddress(mail)) return showToast(`Not an email address: ${badAddress(mail)}`);
    const done = await attempt('Draft not saved', async () => {
      const body = { message: await message(mail) };
      await write(mail.accountId, email.draftId ? 'drafts.update' : 'drafts.create', email.draftId ? { id: email.draftId } : {}, body);
    });
    if (!done) return undefined;
    showToast('Draft saved in Gmail.');
    stale('drafts');
    composing = null;
    refreshView();
    return undefined;
  }
  // Waits 8 seconds with an Undo, then sends.
  function sendSoon(mail, draftId, restore) {
    let cancelled = false;
    const timer = setTimeout(async () => {
      if (cancelled) return;
      const done = await attempt('Not sent', async () => write(mail.accountId, 'messages.send', {}, await message(mail)));
      if (!done) return restore();
      showToast('Sent with Gmail.');
      if (draftId && can.draft) await attempt('The sent draft is still in Drafts', () => write(mail.accountId, 'drafts.delete', { id: draftId }));
      stale('sent', 'drafts');
      refreshView();
      return undefined;
    }, 8000);
    showUndoToast(`Sending to ${[...mail.to, ...mail.cc, ...mail.bcc].join(', ')} in 8s…`, 8, () => {
      cancelled = true;
      clearTimeout(timer);
      restore();
      showToast('Send cancelled.');
    });
  }
  function sendNew() {
    const to = document.getElementById('newToInput').value.split(/[,;]/).map((a) => a.trim()).filter(Boolean);
    if (!to.length || to.some((a) => !VALID.test(a))) return showToast('Enter the recipient address.');
    const editor = document.getElementById('newEditor');
    const written = editor.innerHTML;
    const files = [...attachments.new];
    const mail = { accountId: document.getElementById('newFromSel').value, to, cc: [], bcc: [], subject: document.getElementById('newSubjectInput').value.trim() || '(No Subject)', html: sanitizeEmailHtml(written), files };
    closeModal('newMsgModal');
    const empty = () => {
      editor.innerHTML = '';
      attachments.new = [];
      renderAttachments('new');
      document.getElementById('newToInput').value = '';
      document.getElementById('newSubjectInput').value = '';
    };
    empty();
    return sendSoon(mail, '', () => {
      editor.innerHTML = written;
      attachments.new = files;
      renderAttachments('new');
      document.getElementById('newToInput').value = to.join(', ');
      document.getElementById('newSubjectInput').value = mail.subject;
      document.getElementById('newMsgModal').classList.remove('hidden');
    });
  }
  function sendReply() {
    const email = selected();
    if (!email) return undefined;
    const mail = replyMail(email);
    if (badAddress(mail)) return showToast(`Not an email address: ${badAddress(mail)}`);
    if (!mail.to.length && !mail.cc.length && !mail.bcc.length) return showToast('Add a recipient first.');
    const editor = document.getElementById('replyEditor');
    const written = editor.innerHTML;
    editor.innerHTML = '';
    attachments.reply = [];
    renderAttachments('reply');
    return sendSoon(mail, email.draftId, () => {
      editor.innerHTML = written;
      attachments.reply = mail.files;
      recipients.reply = { to: mail.to, cc: mail.cc, bcc: mail.bcc };
      renderAttachments('reply');
      renderRecipientChips('reply');
    });
  }

  // Who a reply, reply all, forward or draft goes to, and what it starts with.
  const carried = (email) => email.files.map((f) => ({ id: `att_${nextFile++}`, name: f.name, size: `${Math.max(1, Math.round(f.size / 1024))} KB`, progress: 100, from: { messageId: email.gmailId, id: f.id } }));
  let quoted = '';
  function prefill(email, mode) {
    const me = (accounts.find((a) => a.id === email.accountId)?.email || '').toLowerCase();
    const others = (list) => list.filter((a) => a.toLowerCase() !== me);
    const { head } = email;
    let to = [], cc = [], bcc = [];
    if (email.draftId) [to, cc, bcc] = [addresses(head.to), addresses(head.cc), addresses(head.bcc)];
    else if (mode !== 'forward') {
      const mine = head.from.toLowerCase() === me;
      to = mine ? addresses(head.to) : addresses(head.replyTo || head.from);
      if (mode === 'replyAll') cc = others(mine ? addresses(head.cc) : [...addresses(head.to), ...addresses(head.cc)]).filter((a) => !to.includes(a));
    }
    recipients.reply = { to, cc, bcc };
    if (cc.length || bcc.length) document.getElementById('replyCcWrap').classList.remove('hidden');
    const editor = document.getElementById('replyEditor');
    if (!email.draftId) {
      if (quoted && editor.innerHTML === quoted) editor.innerHTML = '';
      quoted = '';
      if (mode === 'forward') {
        editor.innerHTML += `<br><br>---------- Forwarded message ----------<br>From: ${escapeHtml(head.from)}<br>Subject: ${escapeHtml(email.subject)}<br>To: ${escapeHtml(head.to)}<br><br>${email.messages[0].html}`;
        quoted = editor.innerHTML;
      }
    }
    attachments.reply = email.draftId || mode === 'forward' ? carried(email) : [];
    renderAttachments('reply');
    renderRecipientChips('reply');
  }

  function addFiles(context, files) {
    [...files].forEach(async (file) => {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const total = attachments[context].reduce((sum, a) => sum + (a.bytes?.length || 0), 0);
      if (total + bytes.length > MAX_ATTACH) return showToast('Attachments are limited to 2.5 MB together.');
      attachments[context].push({ id: `att_${nextFile++}`, name: file.name, size: `${Math.max(1, Math.round(bytes.length / 1024))} KB`, progress: 100, bytes });
      return renderAttachments(context);
    });
  }
  const newFiles = document.createElement('input');
  newFiles.type = 'file';
  newFiles.multiple = true;
  newFiles.hidden = true;
  newFiles.id = 'swpNewFile';
  newFiles.addEventListener('change', () => { addFiles('new', newFiles.files); newFiles.value = ''; });
  document.body.append(newFiles);

  // --- real mail on screen: Cusana's own functions, pointed at Gmail ---
  function takeOver() {
    real = true;
    // Cusana saves its state to browser storage; real mail must not go there.
    saveAll = () => {};
    logEmailEvent = () => {};
    isExternal = () => false;
    getFilteredEmails = () => {
      const words = currentTab === 'search' ? '' : searchQuery.trim().toLowerCase();
      return state.emails.filter((e) => matchesScope(e, currentScope)
        && (currentTab === 'unread' ? e.status === 'open' && e.unread : e.status === currentTab)
        && (!words || `${e.sender} ${e.email} ${e.subject} ${e.messages[0].plainText}`.toLowerCase().includes(words)))
        .sort((a, b) => b.sortTs - a.sortTs);
    };
    const show = switchTab;
    switchTab = (tab) => { show(tab); gate(); if (FOLDERS[tab] && !loaded.has(tab) && tab !== 'search') openFolder(tab); };
    const search = handleSearch;
    handleSearch = (value) => { if (!value && currentTab === 'search') switchTab('open'); search(value); };
    const pick = selectEmail;
    selectEmail = (id) => {
      pick(id);
      const email = selected();
      if (email && can.modify && !email.draftId && email.labelIds.includes('UNREAD')) modify(email, [], ['UNREAD']);
    };
    const draw = renderReader;
    renderReader = () => {
      const email = selected();
      const kept = { to: [...recipients.reply.to], cc: [...recipients.reply.cc], bcc: [...recipients.reply.bcc] };
      draw();
      if (!email) return;
      if (composing === email.id) {
        recipients.reply = kept; // Cusana would put its own address back on every redraw
        renderRecipientChips('reply');
      } else {
        composing = email.id;
        quoted = '';
        prefill(email, composerMode === 'note' ? 'reply' : composerMode);
      }
    };
    const mode = setComposerMode;
    setComposerMode = (next) => {
      mode(next);
      const email = selected();
      if (email && !email.draftId && next !== 'note') prefill(email, next);
    };
    executeSend = (context) => (can.send ? (context === 'new' ? sendNew() : sendReply()) : showToast('Sending is not available here.'));
    onRealFilePicked = (event, context) => { addFiles(context, event.target.files); event.target.value = ''; };
    handleDrop = (event, context) => { event.preventDefault(); document.getElementById('replyComposerBox').classList.remove('drag-over'); if (can.send || can.draft) addFiles(context, event.dataTransfer?.files || []); };
    addMockAttachment = (context) => (context === 'new' ? newFiles : document.getElementById('replyFileInput')).click();
    const find = (id) => state.emails.find((e) => e.id === id);
    toggleRead = (id) => { const e = find(id); if (e && can.modify) modify(e, e.unread ? [] : ['UNREAD'], e.unread ? ['UNREAD'] : []); };
    toggleLabelOnEmail = (id, label) => { const e = find(id); if (e && can.modify) modify(e, e.labelIds.includes(label) ? [] : [label], e.labelIds.includes(label) ? [label] : []); };
    archiveWithUndo = async (id) => {
      const e = find(id);
      if (!e || !can.modify || e.draftId) return;
      const back = !e.labelIds.includes('INBOX');
      if (await modify(e, back ? ['INBOX'] : [], back ? [] : ['INBOX'])) showUndoToast(back ? 'Moved to Inbox' : 'Conversation archived', 5, () => modify(e, back ? [] : ['INBOX'], back ? ['INBOX'] : []));
    };
    runBulk = async (action) => {
      if (!can.modify || !['read', 'archive'].includes(action)) return;
      const chosen = [...bulkIds].map(find).filter((e) => e && !e.draftId);
      clearBulk();
      const read_ = chosen.some((e) => e.unread);
      for (const e of chosen) await modify(e, action === 'read' && !read_ ? ['UNREAD'] : [], action === 'archive' ? ['INBOX'] : (read_ ? ['UNREAD'] : []));
    };
    // Cusana's menus call togglePopover() from onclick, where browsers now find the element's own method of
    // that name instead and throw. Open them with the page's function.
    const openMenu = window.togglePopover;
    document.addEventListener('click', (event) => {
      const id = event.target.closest?.('[onclick^="togglePopover"]')?.getAttribute('onclick').match(/'([\w-]+)'/)?.[1];
      if (!id) return;
      event.stopImmediatePropagation();
      openMenu(event, id);
    }, true);
    triggerRefresh = load;
    document.getElementById('searchInput').addEventListener('keydown', (event) => {
      const words = event.target.value.trim();
      if (event.key !== 'Enter' || !words) return;
      searchText = words;
      stale('search');
      switchTab('search');
      openFolder('search');
    });

    document.body.classList.add('swp-real');
    const theme = state.accounts[0]?.theme || {};
    const colors = ['#2563EB', '#059669', '#D97706', '#7C3AED'];
    state.accounts = accounts.map((a, i) => ({ id: a.id, name: a.name || a.email, email: a.email, label: 'Gmail', color: colors[i % colors.length], usedGB: 0, quotaGB: 1, theme: { ...theme, signatureHtml: '' } }));
    state.groups = [];
    state.labels = [];
    state.emails = [];
    state.crmNotes = {};
    state.ooo = false;
    state.showSignature = false;
    currentScope = 'all_accounts';
    currentTab = 'open';
    selectedEmailId = null;
    bulkIds.clear();
    addFolderTabs();
    // The sidebar's name card and storage meter are fixed sample text.
    document.querySelector('.nav-section [onclick^="switchNav(\'Opportunity Stages"]')?.parentElement.setAttribute('data-swp-sample', '');
    document.getElementById('sidebarScopeHint')?.parentElement.parentElement.setAttribute('data-swp-sample', '');
    document.getElementById('storageLabel')?.closest('div').parentElement.setAttribute('data-swp-sample', '');
    renderAll();
  }
  function addFolderTabs() {
    const add = (place, after, folder, label) => {
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.className = 'tab-btn';
      tab.dataset.tab = folder;
      tab.textContent = label;
      tab.addEventListener('click', () => switchTab(folder));
      document.querySelector(`.tab-btn[data-tab="${after}"]`)[place](tab);
    };
    add('after', 'unread', 'sent', 'Sent');
    add('after', 'unread', 'drafts', 'Drafts');
    add('after', 'unread', 'starred', 'Starred');
    add('after', 'archive', 'trash', 'Trash');
    add('after', 'archive', 'spam', 'Spam');
  }

  function summary() {
    const inbox = state.emails.filter((e) => e.status === 'open').length;
    const who = accounts.map((a) => a.email).join(', ');
    let text = `Gmail: ${who}. ${inbox} inbox messages.`;
    if (!can.send) text += ' Read only: Slate does not have send permission.';
    else if (!can.modify) text += ' Archiving, stars and labels need Gmail’s modify permission.';
    say(text);
  }

  function load() {
    queue = queue.then(async () => {
      try {
        say('Checking Google…');
        const response = await window.fetch('/api/google/status', { cache: 'no-store' });
        const status = await response.json();
        const usable = status.status === 'CONNECTED' ? (status.accounts || []).filter((a) => a.id === status.activeAccountId || ['CONNECTED', 'EXPIRED'].includes(a.status)) : [];
        const readable = usable.filter((a) => (a.scopes || []).some((s) => GRANTS.read.includes(s)));
        if (!readable.length) {
          if (real) return location.reload();
          say(status.status !== 'CONNECTED'
            ? 'Google is not connected. This is sample data; sending and refresh are off. Sign in to Google in Slate, then reload.'
            : 'Slate does not have permission to read this mailbox. This is sample data; sending and refresh are off.', true);
          return gate();
        }
        accounts = readable;
        // A control is on only when every listed account can use it.
        Object.keys(can).forEach((what) => { can[what] = accounts.every((a) => a.scopes.some((s) => GRANTS[what].includes(s))); });
        if (!real) takeOver();
        document.body.classList.toggle('swp-compose', can.send || can.draft);
        document.body.classList.toggle('swp-modify', can.modify);
        say(`Loading mail for ${accounts.map((a) => a.email).join(', ')}…`);
        const labels = (await Promise.all(accounts.map((a) => read(a.id, 'labels.list', {}).catch(() => ({ labels: [] }))))).flatMap((r) => r.labels || []);
        state.labels = labels.filter((l) => l.type === 'user' && /^[\w-]+$/.test(l.id)).map((l) => ({ id: l.id, name: l.name, color: '#2563EB' }));
        const emails = [];
        for (const folder of loaded) emails.push(...await fetchAll(folder));
        state.emails = emails;
        selectedEmailId = null;
        composing = null;
        bulkIds.clear();
        renderAll();
        summary();
      } catch (error) {
        if (real) { state.emails = []; selectedEmailId = null; renderAll(); }
        say(`Mail could not be loaded: ${error.message}`, true);
      }
      gate();
      return undefined;
    });
    return queue;
  }
  load();
}());
