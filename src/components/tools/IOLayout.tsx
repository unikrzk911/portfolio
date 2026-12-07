import type { ReactNode } from 'react';
import { CopyButton, Panel, download, useToast } from './ui';

type IOLayoutProps = {
  input: string;
  setInput: (s: string) => void;
  inputLabel: string;
  output: string;
  outputLabel: string;
  error?: string;
  controls?: ReactNode;
  filename?: string;
  placeholder?: string;
};

/** Shared input → output layout for converter-style tools. */
export default function IOLayout({ input, setInput, inputLabel, output, outputLabel, error, controls, filename, placeholder }: IOLayoutProps) {
  const toast = useToast();
  return (
    <div className="space-y-4">
      {controls && <div className="card flex flex-wrap items-center gap-2 p-3">{controls}</div>}
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title={inputLabel} actions={<button className="btn-ghost btn-sm" onClick={() => setInput('')}>Clear</button>}>
          <textarea aria-label={inputLabel} className="textarea h-72" value={input} onChange={(e) => setInput(e.target.value)} spellCheck={false} placeholder={placeholder} />
        </Panel>
        <Panel title={outputLabel} actions={<>
          <CopyButton text={error ? '' : output} onCopied={toast.show} />
          {filename && <button className="btn-ghost btn-sm" disabled={!output || !!error} onClick={() => download(filename, output)}>Download</button>}
        </>}>
          {error
            ? <div className="h-72 overflow-auto rounded-xl border border-[var(--del-fg)] bg-surface-2 p-3 font-mono text-[13px] text-del">{error}</div>
            : <textarea aria-label={outputLabel} readOnly className="textarea h-72" value={output} />}
        </Panel>
      </div>
      {toast.node}
    </div>
  );
}
