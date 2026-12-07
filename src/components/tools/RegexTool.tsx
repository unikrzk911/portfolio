import { useEffect, useRef, useState } from 'react';
import type { RegexResult } from '../../lib/regex';
import { CopyButton, Panel, Toggle, useToast } from './ui';

const FLAGS = [
  { f: 'g', label: 'global' },
  { f: 'i', label: 'ignore case' },
  { f: 'm', label: 'multiline' },
  { f: 's', label: 'dotAll' },
  { f: 'u', label: 'unicode' },
  { f: 'y', label: 'sticky' },
];

const LIBRARY = [
  { name: 'Email', p: '[\\w.+-]+@[\\w-]+\\.[\\w.-]+' },
  { name: 'URL', p: 'https?:\\/\\/[^\\s/$.?#].[^\\s]*' },
  { name: 'IPv4', p: '\\b(?:(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)\\.){3}(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)\\b' },
  { name: 'Date (YYYY-MM-DD)', p: '(?<year>\\d{4})-(?<month>0[1-9]|1[0-2])-(?<day>0[1-9]|[12]\\d|3[01])' },
  { name: 'UUID', p: '[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}' },
  { name: 'Hex colour', p: '#(?:[0-9a-fA-F]{3}){1,2}\\b' },
  { name: 'Phone (intl)', p: '\\+?\\d{1,3}[\\s-]?\\(?\\d{2,4}\\)?[\\s-]?\\d{3,4}[\\s-]?\\d{3,4}' },
  { name: 'ICD-10 code', p: '\\b[A-TV-Z]\\d{2}(?:\\.[0-9A-TV-Z]{1,4})?\\b' },
];

const CHEATSHEET: [string, string][] = [
  ['.', 'any character except newline'], ['\\d \\w \\s', 'digit, word char, whitespace'], ['\\D \\W \\S', 'not digit / word / space'],
  ['[abc] [^abc]', 'any of / none of'], ['^ $', 'start / end of line'], ['\\b', 'word boundary'],
  ['* + ?', '0+, 1+, 0 or 1'], ['{n,m}', 'between n and m'], ['*? +?', 'lazy (as few as possible)'],
  ['(…)', 'capture group'], ['(?<name>…)', 'named group'], ['(?:…)', 'non-capturing group'],
  ['a|b', 'a or b'], ['(?=…) (?!…)', 'lookahead / negative'], ['(?<=…) (?<!…)', 'lookbehind / negative'],
  ['\\1  \\k<name>', 'backreference'],
];

const SAMPLE = 'Contact alice@example.com or bob@test.io for info.\nInvoices dated 2026-12-07 and 2025-01-31.\nServer 192.168.1.20 responded with #3b82f6.';

const TIMEOUT_MS = 1500;
const COLORS = ['bg-accent/25', 'bg-amber-400/30'];

export default function RegexTool() {
  const [pattern, setPattern] = useState('[\\w.+-]+@[\\w-]+\\.[\\w.-]+');
  const [flags, setFlags] = useState('g');
  const [text, setText] = useState(SAMPLE);
  const [replaceOn, setReplaceOn] = useState(false);
  const [replacement, setReplacement] = useState('<$&>');
  const [result, setResult] = useState<RegexResult>({ matches: [] });
  const [timedOut, setTimedOut] = useState(false);
  const [showSheet, setShowSheet] = useState(false);
  const worker = useRef<Worker | null>(null);
  const seq = useRef(0);
  const toast = useToast();

  const makeWorker = () => new Worker(new URL('../../lib/regex.worker.ts', import.meta.url), { type: 'module' });

  useEffect(() => {
    worker.current = makeWorker();
    return () => { worker.current?.terminate(); worker.current = null; };
  }, []);

  useEffect(() => {
    if (!worker.current) worker.current = makeWorker();
    const w = worker.current;
    const id = ++seq.current;
    const timer = setTimeout(() => {
      // Catastrophic backtracking: kill and recreate the worker.
      w.terminate();
      worker.current = makeWorker();
      setTimedOut(true);
      setResult({ matches: [] });
    }, TIMEOUT_MS);
    w.onmessage = (e) => {
      if (e.data.id !== seq.current) return;
      clearTimeout(timer);
      setTimedOut(false);
      setResult(e.data.result);
    };
    w.postMessage({ id, pattern, flags, text, replacement: replaceOn ? replacement : undefined });
    return () => clearTimeout(timer);
  }, [pattern, flags, text, replacement, replaceOn]);

  const toggleFlag = (f: string) => setFlags((cur) => (cur.includes(f) ? cur.replace(f, '') : cur + f));

  const segments: { text: string; m?: number }[] = [];
  let pos = 0;
  result.matches.forEach((m, i) => {
    if (m.index > pos) segments.push({ text: text.slice(pos, m.index) });
    if (m.end > m.index) segments.push({ text: text.slice(m.index, m.end), m: i });
    pos = Math.max(pos, m.end);
  });
  segments.push({ text: text.slice(pos) });

  const error = timedOut ? `Stopped after ${TIMEOUT_MS / 1000}s: the pattern is too slow on this text (catastrophic backtracking?).` : result.error;

  return (
    <div className="space-y-4">
      <Panel>
        <label className="label" htmlFor="rx-pattern">Regular expression (JavaScript syntax)</label>
        <div className={`flex items-center rounded-xl border bg-surface-2 font-mono text-sm focus-within:ring-2 focus-within:ring-accent-soft ${error ? 'border-[var(--del-fg)]' : 'border-line focus-within:border-accent'}`}>
          <span className="pl-3 text-muted">/</span>
          <input id="rx-pattern" className="min-w-0 flex-1 bg-transparent px-1 py-2.5 outline-none" value={pattern} onChange={(e) => setPattern(e.target.value)} spellCheck={false} autoCapitalize="off" autoCorrect="off" placeholder="pattern" />
          <span className="text-muted">/</span>
          <span className="w-14 pr-3 text-accent">{flags}</span>
        </div>
        {error && <p className="mt-2 text-xs text-del">{error}</p>}
        <div className="mt-3 flex flex-wrap gap-2">
          {FLAGS.map(({ f, label }) => (
            <Toggle key={f} checked={flags.includes(f)} onChange={() => toggleFlag(f)}>
              <span className="font-mono">{f}</span> <span className="text-muted">{label}</span>
            </Toggle>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <select aria-label="Insert a common pattern" className="input w-auto py-1.5 text-xs" value="" onChange={(e) => e.target.value && setPattern(e.target.value)}>
            <option value="">Insert a common pattern…</option>
            {LIBRARY.map((l) => <option key={l.name} value={l.p}>{l.name}</option>)}
          </select>
          <button className="btn-ghost btn-sm" onClick={() => setShowSheet((s) => !s)}>{showSheet ? 'Hide' : 'Show'} cheat sheet</button>
          <CopyButton text={`/${pattern}/${flags}`} label="Copy regex" onCopied={toast.show} />
        </div>
        {showSheet && (
          <dl className="mt-4 grid gap-x-6 gap-y-1.5 text-xs sm:grid-cols-2">
            {CHEATSHEET.map(([k, v]) => (
              <div key={k} className="flex gap-3"><dt className="w-28 shrink-0 font-mono text-accent">{k}</dt><dd className="text-muted">{v}</dd></div>
            ))}
          </dl>
        )}
      </Panel>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Test string">
          <textarea aria-label="Test string" className="textarea h-56" value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />
        </Panel>
        <Panel title={<>Highlighted <span className="ml-2 font-normal text-muted">{result.matches.length}{result.truncated ? '+' : ''} match{result.matches.length === 1 ? '' : 'es'}</span></>}>
          <pre className="h-56 overflow-auto whitespace-pre-wrap break-words rounded-xl border border-line bg-surface-2 p-3 font-mono text-[13px] leading-relaxed">
            {segments.map((s, i) => s.m === undefined ? <span key={i}>{s.text}</span> : <mark key={i} title={`Match ${s.m + 1}`} className={`rounded px-0.5 ${COLORS[s.m % 2]}`}>{s.text}</mark>)}
          </pre>
        </Panel>
      </div>

      <Panel title="Replace" actions={<Toggle checked={replaceOn} onChange={setReplaceOn}>Enable</Toggle>}>
        {replaceOn ? (
          <div className="space-y-3">
            <input aria-label="Replacement" className="input font-mono" value={replacement} onChange={(e) => setReplacement(e.target.value)} placeholder="Replacement: $1, $<name>, $&" spellCheck={false} />
            <pre className="max-h-56 overflow-auto whitespace-pre-wrap break-words rounded-xl border border-line bg-surface-2 p-3 font-mono text-[13px]">{result.replaced ?? ''}</pre>
            <CopyButton text={result.replaced ?? ''} label="Copy result" onCopied={toast.show} />
          </div>
        ) : <p className="text-sm text-muted">Turn on to preview a replacement using $1, $&lt;name&gt; and $&amp;.</p>}
      </Panel>

      <Panel title="Matches & groups">
        {result.matches.length === 0 ? <p className="text-sm text-muted">No matches.</p> : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-muted"><tr><th className="py-2 pr-4 font-medium">#</th><th className="py-2 pr-4 font-medium">Match</th><th className="py-2 pr-4 font-medium">Position</th><th className="py-2 font-medium">Groups</th></tr></thead>
              <tbody className="divide-y divide-line font-mono">
                {result.matches.slice(0, 500).map((m, i) => (
                  <tr key={i}>
                    <td className="py-2 pr-4 text-muted">{i + 1}</td>
                    <td className="py-2 pr-4 break-all">{m.text || <span className="text-muted">(empty)</span>}</td>
                    <td className="py-2 pr-4 whitespace-nowrap text-muted">{m.index}–{m.end}</td>
                    <td className="py-2">{m.groups.length === 0 ? <span className="text-muted">—</span> : m.groups.map((g) => (
                      <div key={g.index}><span className="text-accent">{g.name ?? `$${g.index}`}</span>: {g.value ?? <span className="text-muted">undefined</span>}</div>
                    ))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
      {toast.node}
    </div>
  );
}
