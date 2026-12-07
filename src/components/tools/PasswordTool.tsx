import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  generatePassword, generatePassphrase, passphraseEntropy, passwordEntropy, randomBytes, strengthLabel, toBase64Url, toHex,
  type SetName,
} from '../../lib/password';
import { CopyButton, Panel, Segmented, Toggle, useToast } from './ui';

type Mode = 'password' | 'passphrase' | 'hex' | 'token';

const SET_LABELS: { id: SetName; label: string }[] = [
  { id: 'lower', label: 'a–z' },
  { id: 'upper', label: 'A–Z' },
  { id: 'digits', label: '0–9' },
  { id: 'symbols', label: '!@#$' },
];

const BAR = ['bg-[var(--del-fg)]', 'bg-amber-400', 'bg-accent', 'bg-[var(--add-fg)]'];

export default function PasswordTool() {
  const [mode, setMode] = useState<Mode>('password');
  const [length, setLength] = useState(20);
  const [count, setCount] = useState(5);
  const [sets, setSets] = useState<SetName[]>(['lower', 'upper', 'digits', 'symbols']);
  const [noLookalikes, setNoLookalikes] = useState(false);
  const [exclude, setExclude] = useState('');
  const [words, setWords] = useState(5);
  const [sep, setSep] = useState('-');
  const [cap, setCap] = useState(true);
  const [num, setNum] = useState(true);
  const [bytes, setBytes] = useState(32);
  const [items, setItems] = useState<string[]>([]);
  const [error, setError] = useState('');
  const toast = useToast();

  const generateOne = useCallback((): string => {
    switch (mode) {
      case 'password': return generatePassword({ length, sets, excludeLookalikes: noLookalikes, exclude });
      case 'passphrase': return generatePassphrase(words, sep, cap, num);
      case 'hex': return toHex(randomBytes(bytes));
      case 'token': return toBase64Url(randomBytes(bytes));
    }
  }, [mode, length, sets, noLookalikes, exclude, words, sep, cap, num, bytes]);

  const regenerate = useCallback(() => {
    try {
      setItems(Array.from({ length: count }, generateOne));
      setError('');
    } catch (e) {
      setItems([]);
      setError((e as Error).message);
    }
  }, [count, generateOne]);

  useEffect(regenerate, [regenerate]);

  const bits = useMemo(() => {
    switch (mode) {
      case 'password': return passwordEntropy({ length, sets, excludeLookalikes: noLookalikes, exclude });
      case 'passphrase': return passphraseEntropy(words, num);
      case 'hex': case 'token': return bytes * 8;
    }
  }, [mode, length, sets, noLookalikes, exclude, words, num, bytes]);
  const strength = strengthLabel(bits);

  const toggleSet = (s: SetName) => setSets((cur) => (cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s]));

  return (
    <div className="space-y-4">
      <Panel>
        <div className="overflow-x-auto pb-1">
          <Segmented label="Type" value={mode} onChange={setMode} options={[
            { value: 'password', label: 'Password' }, { value: 'passphrase', label: 'Passphrase' },
            { value: 'hex', label: 'Hex secret' }, { value: 'token', label: 'URL-safe token' },
          ]} />
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          {mode === 'password' && (
            <>
              <div>
                <label className="label" htmlFor="pw-len">Length: <span className="text-fg">{length}</span></label>
                <div className="flex items-center gap-3">
                  <input id="pw-len" type="range" min={4} max={128} value={length} onChange={(e) => setLength(+e.target.value)} className="flex-1 accent-[var(--accent)]" />
                  <input aria-label="Length" type="number" min={4} max={128} value={length} onChange={(e) => setLength(Math.min(128, Math.max(4, +e.target.value || 4)))} className="input w-20" />
                </div>
              </div>
              <div>
                <span className="label">Characters</span>
                <div className="flex flex-wrap gap-2">
                  {SET_LABELS.map((s) => <Toggle key={s.id} checked={sets.includes(s.id)} onChange={() => toggleSet(s.id)}><span className="font-mono">{s.label}</span></Toggle>)}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Toggle checked={noLookalikes} onChange={setNoLookalikes}>Exclude look-alikes (0 O o 1 l I)</Toggle>
              </div>
              <div>
                <label className="label" htmlFor="pw-ex">Exclude characters</label>
                <input id="pw-ex" className="input font-mono" value={exclude} onChange={(e) => setExclude(e.target.value)} placeholder="e.g. {}[]" />
              </div>
            </>
          )}
          {mode === 'passphrase' && (
            <>
              <div>
                <label className="label" htmlFor="pp-words">Words: <span className="text-fg">{words}</span></label>
                <input id="pp-words" type="range" min={3} max={12} value={words} onChange={(e) => setWords(+e.target.value)} className="w-full accent-[var(--accent)]" />
              </div>
              <div>
                <label className="label" htmlFor="pp-sep">Separator</label>
                <input id="pp-sep" className="input w-24 font-mono" maxLength={3} value={sep} onChange={(e) => setSep(e.target.value)} />
              </div>
              <div className="flex flex-wrap gap-2 sm:col-span-2">
                <Toggle checked={cap} onChange={setCap}>Capitalize words</Toggle>
                <Toggle checked={num} onChange={setNum}>Add a number</Toggle>
              </div>
            </>
          )}
          {(mode === 'hex' || mode === 'token') && (
            <div>
              <label className="label" htmlFor="b-len">Bytes of randomness: <span className="text-fg">{bytes}</span></label>
              <input id="b-len" type="range" min={8} max={128} step={8} value={bytes} onChange={(e) => setBytes(+e.target.value)} className="w-full accent-[var(--accent)]" />
            </div>
          )}
          <div>
            <label className="label" htmlFor="pw-count">How many: <span className="text-fg">{count}</span></label>
            <input id="pw-count" type="range" min={1} max={50} value={count} onChange={(e) => setCount(+e.target.value)} className="w-full accent-[var(--accent)]" />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-4">
          <div className="flex-1 min-w-[200px]">
            <div className="flex justify-between text-xs"><span className="font-medium">{strength.label}</span><span className="text-muted">~{Math.round(bits)} bits of entropy</span></div>
            <div className="mt-1.5 grid grid-cols-4 gap-1">
              {[0, 1, 2, 3].map((i) => <div key={i} className={`h-1.5 rounded-full ${i <= strength.level ? BAR[strength.level] : 'bg-line'}`} />)}
            </div>
          </div>
          <button className="btn-primary" onClick={regenerate}>↻ Regenerate</button>
        </div>
      </Panel>

      <Panel title="Generated" actions={<CopyButton text={items.join('\n')} label="Copy all" onCopied={toast.show} />}>
        {error ? <p className="text-sm text-del">{error}</p> : (
          <ul className="divide-y divide-line">
            {items.map((p, i) => (
              <li key={i} className="flex items-center gap-3 py-2">
                <code className="flex-1 break-all font-mono text-[13px]">{p}</code>
                <CopyButton text={p} onCopied={toast.show} />
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 text-xs text-muted">Generated with crypto.getRandomValues in your browser. Nothing is stored or sent anywhere.</p>
      </Panel>
      {toast.node}
    </div>
  );
}
