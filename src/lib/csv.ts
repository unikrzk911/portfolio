export function detectDelimiter(text: string): string {
  const first = text.split(/\r?\n/)[0] ?? '';
  const counts = [',', ';', '\t', '|'].map((d) => [d, first.split(d).length - 1] as const);
  counts.sort((a, b) => b[1] - a[1]);
  return counts[0][1] > 0 ? counts[0][0] : ',';
}

/** RFC 4180 CSV parser: quoted fields, escaped quotes, newlines inside quotes. */
export function parseCsv(text: string, delimiter = ','): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; } else inQuotes = false;
      } else field += c;
    } else if (c === '"' && field === '') inQuotes = true;
    else if (c === delimiter) { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); rows.push(row); row = []; field = '';
    } else field += c;
  }
  if (inQuotes) throw new Error('Unclosed quoted field.');
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => !(r.length === 1 && r[0] === ''));
}

function coerce(v: string): unknown {
  if (v === '') return '';
  if (/^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?$/.test(v)) return Number(v);
  if (v === 'true' || v === 'false') return v === 'true';
  if (v === 'null') return null;
  return v;
}

export function csvToJson(text: string, opts: { delimiter?: string; header?: boolean; typed?: boolean } = {}): unknown[] {
  const d = opts.delimiter || detectDelimiter(text);
  const rows = parseCsv(text, d);
  const conv = opts.typed ? coerce : (v: string) => v;
  if (opts.header === false) return rows.map((r) => r.map(conv));
  const [head = [], ...body] = rows;
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h, conv(r[i] ?? '')])));
}

function esc(v: unknown, d: string): string {
  const s = v === null || v === undefined ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v);
  return /["\r\n]/.test(s) || s.includes(d) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function jsonToCsv(json: string, delimiter = ','): string {
  const data = JSON.parse(json);
  const arr = Array.isArray(data) ? data : [data];
  if (arr.length === 0) return '';
  if (arr.every(Array.isArray)) return arr.map((r: unknown[]) => r.map((v) => esc(v, delimiter)).join(delimiter)).join('\n');
  const keys: string[] = [];
  for (const o of arr) if (o && typeof o === 'object') for (const k of Object.keys(o)) if (!keys.includes(k)) keys.push(k);
  return [keys.map((k) => esc(k, delimiter)).join(delimiter), ...arr.map((o: Record<string, unknown>) => keys.map((k) => esc(o?.[k], delimiter)).join(delimiter))].join('\n');
}
