import { diffArrays, diffChars, diffWordsWithSpace, createTwoFilesPatch } from 'diff';

export type DiffLevel = 'line' | 'word' | 'char';
export type DiffOptions = {
  ignoreWhitespace?: boolean;
  ignoreCase?: boolean;
  ignoreBlankLines?: boolean;
  ignoreLineEndings?: boolean;
  level?: DiffLevel;
};
export type Part = { text: string; changed: boolean };
export type Side = { n: number; text: string; parts?: Part[] };
export type Row =
  | { kind: 'same'; left: Side; right: Side }
  | { kind: 'del'; left: Side }
  | { kind: 'add'; right: Side }
  | { kind: 'mod'; left: Side; right: Side };
export type DiffResult = { rows: Row[]; added: number; removed: number; unchanged: number; identical: boolean };

type Line = { n: number; text: string; key: string };

export function splitLines(text: string, ignoreLineEndings = true): string[] {
  if (text === '') return [];
  const t = ignoreLineEndings ? text.replace(/\r\n?/g, '\n') : text;
  const lines = ignoreLineEndings ? t.split('\n') : t.split(/(?<=\n)/).map((l) => l.replace(/\n$/, ''));
  if (lines.length > 1 && lines[lines.length - 1] === '') lines.pop();
  return lines;
}

function normalize(line: string, o: DiffOptions): string {
  let s = line;
  if (o.ignoreWhitespace) s = s.replace(/\s+/g, ' ').trim();
  if (o.ignoreCase) s = s.toLowerCase();
  return s;
}

function toLines(text: string, o: DiffOptions): Line[] {
  return splitLines(text, o.ignoreLineEndings ?? true)
    .map((t, i) => ({ n: i + 1, text: t, key: normalize(t, o) }))
    .filter((l) => !(o.ignoreBlankLines && l.text.trim() === ''));
}

function inline(a: string, b: string, level: DiffLevel, o: DiffOptions): [Part[], Part[]] {
  const changes = level === 'char' ? diffChars(a, b, { ignoreCase: o.ignoreCase }) : diffWordsWithSpace(a, b, { ignoreCase: o.ignoreCase });
  const left: Part[] = [];
  const right: Part[] = [];
  for (const c of changes) {
    if (c.added) right.push({ text: c.value, changed: true });
    else if (c.removed) left.push({ text: c.value, changed: true });
    else {
      left.push({ text: c.value, changed: false });
      right.push({ text: c.value, changed: false });
    }
  }
  return [left, right];
}

export function computeDiff(original: string, modified: string, o: DiffOptions = {}): DiffResult {
  const level = o.level ?? 'word';
  const a = toLines(original, o);
  const b = toLines(modified, o);
  const changes = diffArrays(a, b, { comparator: (x: Line, y: Line) => x.key === y.key });
  const rows: Row[] = [];
  let added = 0, removed = 0, unchanged = 0;
  let pendingDel: Line[] = [];

  const flushDel = () => {
    for (const l of pendingDel) rows.push({ kind: 'del', left: { n: l.n, text: l.text } });
    removed += pendingDel.length;
    pendingDel = [];
  };

  let ai = 0, bi = 0;
  for (const c of changes) {
    const count = c.count ?? c.value.length;
    if (c.removed) {
      flushDel();
      pendingDel = a.slice(ai, ai + count);
      ai += count;
    } else if (c.added) {
      const items = b.slice(bi, bi + count);
      bi += count;
      const pairs = Math.min(pendingDel.length, items.length);
      for (let i = 0; i < pairs; i++) {
        const l = pendingDel[i], r = items[i];
        const row: Row = { kind: 'mod', left: { n: l.n, text: l.text }, right: { n: r.n, text: r.text } };
        if (level !== 'line') [row.left.parts, row.right.parts] = inline(l.text, r.text, level, o);
        rows.push(row);
      }
      removed += pairs;
      added += items.length;
      pendingDel = pendingDel.slice(pairs);
      flushDel();
      for (const r of items.slice(pairs)) rows.push({ kind: 'add', right: { n: r.n, text: r.text } });
    } else {
      flushDel();
      for (let i = 0; i < count; i++) {
        const l = a[ai + i], r = b[bi + i];
        unchanged++;
        rows.push({ kind: 'same', left: { n: l.n, text: l.text }, right: { n: r.n, text: r.text } });
      }
      ai += count;
      bi += count;
    }
  }
  flushDel();

  return { rows, added, removed, unchanged, identical: added === 0 && removed === 0 };
}

export function unifiedPatch(original: string, modified: string, names = ['original', 'modified']): string {
  return createTwoFilesPatch(names[0], names[1], original, modified, '', '', { context: 3 });
}
