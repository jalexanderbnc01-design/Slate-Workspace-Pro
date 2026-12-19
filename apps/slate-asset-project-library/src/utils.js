export const $ = (id) => document.getElementById(id);

export function uid() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

export function esc(x) {
  return String(x ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));
}

export function money(x, currency = 'USD') {
  const num = Number(x || 0);
  const safeNum = Number.isFinite(num) ? num : 0;
  try {
    return safeNum.toLocaleString('en-US', {
      style: 'currency',
      currency: currency || 'USD',
      maximumFractionDigits: 0
    });
  } catch {
    return '$' + Math.round(safeNum).toLocaleString('en-US');
  }
}

export function moneyPrecise(x, currency = 'USD') {
  const num = Number(x || 0);
  const safeNum = Number.isFinite(num) ? num : 0;
  try {
    return safeNum.toLocaleString('en-US', {
      style: 'currency',
      currency: currency || 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  } catch {
    return '$' + safeNum.toFixed(2);
  }
}

export function today() {
  return new Date().toLocaleDateString('en-CA');
}

export function dateKey(d) {
  const dt = d instanceof Date ? d : new Date(d);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

export function daysBetween(d1, d2) {
  const t1 = Date.parse(d1);
  const t2 = Date.parse(d2);
  if (!Number.isFinite(t1) || !Number.isFinite(t2)) return null;
  return Math.round((t2 - t1) / (1000 * 60 * 60 * 24));
}

export function validId(x) {
  return typeof x === 'string' && /^[a-zA-Z0-9_-]+$/.test(x);
}

export function safeLink(s) {
  if (!s || typeof s !== 'string') return '';
  try {
    const u = new URL(s.trim());
    return ['http:', 'https:'].includes(u.protocol) ? u.href : '';
  } catch {
    return '';
  }
}

export const MEDIA_MAX_FILE = 512 * 1024;
export const MEDIA_MAX_TOTAL = 2 * 1024 * 1024;

export function safeMediaData(s) {
  if (typeof s !== 'string') return false;
  if (!/^data:[a-z0-9.+-]+\/[a-z0-9.+-]+;base64,[a-z0-9+/=]*$/i.test(s)) return false;
  if (s.length >= MEDIA_MAX_FILE * 1.38 + 200) return false;
  const parts = s.split(',');
  return parts.length === 2 && parts[1].length % 4 === 0;
}

export function mediaBytes(m) {
  if (!m?.data) return 0;
  const parts = m.data.split(',');
  return parts[1] ? Math.ceil((parts[1].length * 3) / 4) : 0;
}

export function isImage(m) {
  return m?.kind === 'file' && /^data:image\/(png|jpeg|webp|gif|avif);base64,/i.test(m.data || '');
}

export function wouldCycle(id, parent, items) {
  const seen = new Set([id]);
  let cur = parent;
  while (cur) {
    if (seen.has(cur)) return true;
    seen.add(cur);
    cur = items.find((x) => x.id === cur)?.parentId;
  }
  return false;
}

export function csvCell(v) {
  return '"' + String(v ?? '').replace(/^[=+@\-\t\r]/, "'$&").replaceAll('"', '""') + '"';
}

export function parseCSV(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;
  const s = String(text || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (inQuotes) {
      if (ch === '"' && s[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(cell);
        cell = '';
      } else if (ch === '\n') {
        row.push(cell);
        if (row.some((c) => c.trim() !== '')) rows.push(row);
        row = [];
        cell = '';
      } else {
        cell += ch;
      }
    }
  }
  row.push(cell);
  if (row.some((c) => c.trim() !== '')) rows.push(row);
  if (!rows.length) return { headers: [], rows: [] };
  return {
    headers: rows[0].map((h) => h.trim()),
    rows: rows.slice(1)
  };
}

export function downloadJSON(data, filename) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadCSV(lines, filename) {
  const content = lines.map((r) => r.map(csvCell).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function cloneDeep(x) {
  return JSON.parse(JSON.stringify(x));
}

export function fuzzyScore(text, query) {
  if (!query) return 1;
  const t = String(text || '').toLowerCase();
  const q = String(query || '').toLowerCase().trim();
  if (!q) return 1;
  if (t === q) return 100;
  if (t.startsWith(q)) return 80;
  if (t.includes(q)) return 60;
  let ti = 0;
  let score = 0;
  for (let qi = 0; qi < q.length; qi++) {
    const idx = t.indexOf(q[qi], ti);
    if (idx < 0) return 0;
    score += idx === ti ? 5 : 1;
    ti = idx + 1;
  }
  return score;
}

export function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error || Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export function overdue(a) {
  if (!a?.due) return false;
  return a.due < today() && !['Archived', 'Disposed', 'Retired'].includes(a.status);
}

export function expiringSoon(a, withinDays = 30) {
  if (!a?.expirationDate) return false;
  if (['Archived', 'Disposed', 'Retired'].includes(a.status)) return false;
  const diff = daysBetween(today(), a.expirationDate);
  return diff !== null && diff <= withinDays;
}
