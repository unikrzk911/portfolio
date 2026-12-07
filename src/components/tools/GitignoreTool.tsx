import { useEffect, useMemo, useState } from 'react';
import { TEMPLATES, buildGitignore, type Template } from '../../lib/gitignore';
import { CopyButton, Panel, download, useToast } from './ui';

const GROUPS: Template['group'][] = ['Languages', 'Frameworks & Tools', 'Editors', 'OS', 'Misc'];
const PRESETS = [
  { name: 'Python data', ids: ['python', 'jupyter', 'env', 'data', 'vscode', 'macos'] },
  { name: 'Node web app', ids: ['node', 'env', 'logs', 'vscode', 'macos', 'windows'] },
  { name: 'Infra', ids: ['terraform', 'k8s', 'docker', 'env'] },
];

function readHash(): string[] {
  const h = new URLSearchParams(window.location.hash.slice(1)).get('t');
  return h ? h.split(',').filter((id) => TEMPLATES.some((t) => t.id === id)) : ['node', 'env', 'macos'];
}

export default function GitignoreTool() {
  const [selected, setSelected] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const [output, setOutput] = useState('');
  const [edited, setEdited] = useState(false);
  const toast = useToast();

  useEffect(() => setSelected(readHash()), []);
  useEffect(() => {
    if (!selected.length && !window.location.hash) return;
    history.replaceState(null, '', `#t=${selected.join(',')}`);
  }, [selected]);

  const generated = useMemo(() => buildGitignore(selected), [selected]);
  useEffect(() => { setOutput(generated); setEdited(false); }, [generated]);

  const toggle = (id: string) => setSelected((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  const q = query.trim().toLowerCase();
  const visible = TEMPLATES.filter((t) => !q || t.name.toLowerCase().includes(q) || t.id.includes(q));

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <Panel title={`Templates (${selected.length} selected)`} actions={<button className="btn-ghost btn-sm" onClick={() => setSelected([])}>Clear</button>}>
        <input aria-label="Search templates" className="input" placeholder="Search: python, terraform, vscode…" value={query} onChange={(e) => setQuery(e.target.value)} />
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-muted">Presets:</span>
          {PRESETS.map((p) => <button key={p.name} className="btn-ghost btn-sm" onClick={() => setSelected(p.ids)}>{p.name}</button>)}
        </div>
        <div className="mt-4 space-y-4">
          {GROUPS.map((g) => {
            const list = visible.filter((t) => t.group === g);
            if (!list.length) return null;
            return (
              <div key={g}>
                <p className="mb-2 text-xs font-medium text-muted">{g}</p>
                <div className="flex flex-wrap gap-2">
                  {list.map((t) => {
                    const on = selected.includes(t.id);
                    return (
                      <button key={t.id} type="button" aria-pressed={on} onClick={() => toggle(t.id)}
                        className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${on ? 'border-accent bg-accent text-white' : 'border-line hover:border-accent hover:text-accent'}`}>
                        {on ? '✓ ' : ''}{t.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
          {visible.length === 0 && <p className="text-sm text-muted">No template matches “{query}”.</p>}
        </div>
      </Panel>

      <Panel
        title={<>.gitignore {edited && <span className="ml-2 text-xs font-normal text-muted">edited</span>}</>}
        actions={<>
          {edited && <button className="btn-ghost btn-sm" onClick={() => { setOutput(generated); setEdited(false); }}>Reset</button>}
          <CopyButton text={output} onCopied={toast.show} />
          <button className="btn-primary btn-sm" disabled={!output} onClick={() => download('.gitignore', output)}>Download</button>
        </>}
      >
        <textarea aria-label="Generated .gitignore" className="textarea h-[28rem]" value={output} spellCheck={false}
          placeholder="Pick one or more templates on the left." onChange={(e) => { setOutput(e.target.value); setEdited(true); }} />
        <p className="mt-2 text-xs text-muted">Duplicate rules are removed. The link in your address bar shares this selection. Templates adapted from github/gitignore (CC0).</p>
      </Panel>
      {toast.node}
    </div>
  );
}
