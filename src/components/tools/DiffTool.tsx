import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { computeDiff, unifiedPatch, type DiffLevel, type Part, type Row, type Side } from '../../lib/diff';
import { CopyButton, Panel, Segmented, Toggle, download, useMediaQuery, useToast } from './ui';

const SAMPLE_A = `server:
  host: 0.0.0.0
  port: 8080
  timeout: 30
logging:
  level: info
features:
  - search
  - export`;
const SAMPLE_B = `server:
  host: 0.0.0.0
  port: 8443
  timeout: 30
  tls: true
logging:
  level: debug
features:
  - search`;

function Text({ side }: { side?: Side }) {
  if (!side) return null;
  if (!side.parts) return <>{side.text || ' '}</>;
  return (
    <>
      {side.parts.map((p: Part, i) =>
        p.changed ? <mark key={i} className="diff-strong rounded-sm text-inherit">{p.text}</mark> : <span key={i}>{p.text}</span>,
      )}
    </>
  );
}

const rowBg = { add: 'diff-add', del: 'diff-del' } as const;

function Gutter({ n }: { n?: number }) {
  return <span className="select-none w-10 shrink-0 pr-2 text-right text-muted/70">{n ?? ''}</span>;
}

function SplitView({ rows }: { rows: Row[] }) {
  return (
    <div className="overflow-x-auto">
      <div className="grid min-w-[640px] grid-cols-2 font-mono text-[12.5px] leading-6">
        {rows.map((r, i) => {
          const l = r.kind === 'add' ? undefined : r.left;
          const rt = r.kind === 'del' ? undefined : r.right;
          const lc = r.kind === 'del' || r.kind === 'mod' ? rowBg.del : r.kind === 'add' ? 'diff-empty' : '';
          const rc = r.kind === 'add' || r.kind === 'mod' ? rowBg.add : r.kind === 'del' ? 'diff-empty' : '';
          return [
            <div key={i + 'l'} className={`flex border-r border-line ${lc}`}>
              <Gutter n={l?.n} />
              <span className="w-4 shrink-0 select-none text-del">{l && r.kind !== 'same' ? '−' : ''}</span>
              <span className="whitespace-pre-wrap break-all pr-2"><Text side={l} /></span>
            </div>,
            <div key={i + 'r'} className={`flex ${rc}`}>
              <Gutter n={rt?.n} />
              <span className="w-4 shrink-0 select-none text-add">{rt && r.kind !== 'same' ? '+' : ''}</span>
              <span className="whitespace-pre-wrap break-all pr-2"><Text side={rt} /></span>
            </div>,
          ];
        })}
      </div>
    </div>
  );
}

function UnifiedView({ rows }: { rows: Row[] }) {
  const lines: { cls: string; sign: string; ln?: number; rn?: number; side: Side }[] = [];
  for (const r of rows) {
    if (r.kind === 'same') lines.push({ cls: '', sign: ' ', ln: r.left.n, rn: r.right.n, side: r.left });
    if (r.kind === 'del' || r.kind === 'mod') lines.push({ cls: rowBg.del, sign: '−', ln: r.left.n, side: r.left });
    if (r.kind === 'add' || r.kind === 'mod') lines.push({ cls: rowBg.add, sign: '+', rn: r.right.n, side: r.right });
  }
  return (
    <div className="overflow-x-auto font-mono text-[12.5px] leading-6">
      {lines.map((l, i) => (
        <div key={i} className={`flex ${l.cls}`}>
          <Gutter n={l.ln} />
          <Gutter n={l.rn} />
          <span className={`w-4 shrink-0 select-none ${l.sign === '+' ? 'text-add' : 'text-del'}`}>{l.sign.trim()}</span>
          <span className="whitespace-pre-wrap break-all pr-2"><Text side={l.side} /></span>
        </div>
      ))}
    </div>
  );
}

function FileInput({ onLoad }: { onLoad: (t: string) => void }) {
  return (
    <label className="btn-ghost btn-sm">
      Open file
      <input type="file" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; if (f) onLoad(await f.text()); e.target.value = ''; }} />
    </label>
  );
}

export default function DiffTool() {
  const [a, setA] = useState(SAMPLE_A);
  const [b, setB] = useState(SAMPLE_B);
  const [level, setLevel] = useState<DiffLevel>('word');
  const [view, setView] = useState<'split' | 'unified'>('split');
  const [opts, setOpts] = useState({ ignoreWhitespace: false, ignoreCase: false, ignoreBlankLines: false, ignoreLineEndings: true });
  const small = useMediaQuery('(max-width: 767px)');
  const toast = useToast();
  useEffect(() => { if (small) setView('unified'); }, [small]);

  const da = useDeferredValue(a);
  const db = useDeferredValue(b);
  const result = useMemo(() => computeDiff(da, db, { ...opts, level }), [da, db, opts, level]);
  const patch = useMemo(() => unifiedPatch(da, db), [da, db]);
  const set = (k: keyof typeof opts) => (v: boolean) => setOpts((o) => ({ ...o, [k]: v }));

  const dropProps = (setter: (t: string) => void) => ({
    onDragOver: (e: React.DragEvent) => e.preventDefault(),
    onDrop: async (e: React.DragEvent) => { e.preventDefault(); const f = e.dataTransfer.files?.[0]; if (f) setter(await f.text()); },
  });

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <Panel title="Original" actions={<><FileInput onLoad={setA} /><button className="btn-ghost btn-sm" onClick={() => setA('')}>Clear</button></>}>
          <textarea aria-label="Original text" className="textarea h-48 sm:h-64" value={a} onChange={(e) => setA(e.target.value)} spellCheck={false} placeholder="Paste or drop the original text…" {...dropProps(setA)} />
        </Panel>
        <Panel title="Modified" actions={<><FileInput onLoad={setB} /><button className="btn-ghost btn-sm" onClick={() => setB('')}>Clear</button></>}>
          <textarea aria-label="Modified text" className="textarea h-48 sm:h-64" value={b} onChange={(e) => setB(e.target.value)} spellCheck={false} placeholder="Paste or drop the modified text…" {...dropProps(setB)} />
        </Panel>
      </div>

      <div className="card flex flex-wrap items-center gap-2 p-3">
        <Segmented label="Highlight level" value={level} onChange={setLevel} options={[{ value: 'line', label: 'Line' }, { value: 'word', label: 'Word' }, { value: 'char', label: 'Character' }]} />
        <Segmented label="View" value={view} onChange={setView} options={[{ value: 'split', label: 'Side by side' }, { value: 'unified', label: 'Unified' }]} />
        <Toggle checked={opts.ignoreWhitespace} onChange={set('ignoreWhitespace')}>Ignore whitespace</Toggle>
        <Toggle checked={opts.ignoreCase} onChange={set('ignoreCase')}>Ignore case</Toggle>
        <Toggle checked={opts.ignoreBlankLines} onChange={set('ignoreBlankLines')}>Ignore blank lines</Toggle>
        <Toggle checked={opts.ignoreLineEndings} onChange={set('ignoreLineEndings')}>Ignore CRLF/LF</Toggle>
        <div className="ml-auto flex flex-wrap gap-2">
          <button className="btn-ghost btn-sm" onClick={() => { setA(b); setB(a); }}>⇄ Swap</button>
          <button className="btn-ghost btn-sm" onClick={() => { setA(SAMPLE_A); setB(SAMPLE_B); }}>Sample</button>
        </div>
      </div>

      <Panel
        title={
          <span className="flex flex-wrap items-center gap-3 font-normal">
            <span className="font-semibold">Result</span>
            <span className="text-add">+{result.added} added</span>
            <span className="text-del">−{result.removed} removed</span>
            <span className="text-muted">{result.unchanged} unchanged</span>
          </span>
        }
        actions={<><CopyButton text={patch} label="Copy patch" onCopied={toast.show} /><button className="btn-ghost btn-sm" onClick={() => download('changes.diff', patch)}>Download .diff</button></>}
      >
        {!a && !b ? (
          <p className="py-8 text-center text-sm text-muted">Paste text into both boxes to compare.</p>
        ) : result.identical ? (
          <p className="py-8 text-center text-sm text-muted">No differences found{(opts.ignoreWhitespace || opts.ignoreCase || opts.ignoreBlankLines) ? ' with the current ignore options' : ''}.</p>
        ) : view === 'split' ? <SplitView rows={result.rows} /> : <UnifiedView rows={result.rows} />}
      </Panel>
      {toast.node}
    </div>
  );
}
