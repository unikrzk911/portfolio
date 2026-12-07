import { WORDS } from './wordlist';

export const SETS = {
  lower: 'abcdefghijklmnopqrstuvwxyz',
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  digits: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{};:,.<>?/~',
} as const;
export type SetName = keyof typeof SETS;
export const LOOKALIKES = '0Oo1lI|`\'"';

/** Unbiased random integer in [0, max) using rejection sampling over crypto.getRandomValues. */
export function randomInt(max: number): number {
  if (!Number.isInteger(max) || max <= 0 || max > 2 ** 32) throw new RangeError('max must be 1..2^32');
  const limit = Math.floor(2 ** 32 / max) * max;
  const buf = new Uint32Array(1);
  for (;;) {
    crypto.getRandomValues(buf);
    if (buf[0] < limit) return buf[0] % max;
  }
}

function shuffle<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export type PasswordOptions = { length: number; sets: SetName[]; excludeLookalikes?: boolean; exclude?: string };

export function charPools(o: PasswordOptions): string[] {
  const banned = new Set([...(o.excludeLookalikes ? LOOKALIKES : ''), ...(o.exclude ?? '')]);
  return o.sets.map((s) => [...SETS[s]].filter((c) => !banned.has(c)).join('')).filter((p) => p.length > 0);
}

export function generatePassword(o: PasswordOptions): string {
  const pools = charPools(o);
  if (pools.length === 0) throw new Error('Choose at least one character set.');
  const all = [...new Set(pools.join(''))].join('');
  const length = Math.max(o.length, pools.length);
  const chars = pools.map((p) => p[randomInt(p.length)]); // at least one from each chosen set
  while (chars.length < length) chars.push(all[randomInt(all.length)]);
  return shuffle(chars).join('');
}

export function passwordEntropy(o: PasswordOptions): number {
  const size = new Set(charPools(o).join('')).size;
  return size > 0 ? o.length * Math.log2(size) : 0;
}

export function generatePassphrase(words: number, separator = '-', capitalize = false, addNumber = false): string {
  const list = Array.from({ length: words }, () => {
    const w = WORDS[randomInt(WORDS.length)];
    return capitalize ? w[0].toUpperCase() + w.slice(1) : w;
  });
  if (addNumber) list.push(String(randomInt(100)));
  return list.join(separator);
}

export function passphraseEntropy(words: number, addNumber = false): number {
  return words * Math.log2(WORDS.length) + (addNumber ? Math.log2(100) : 0);
}

export function randomBytes(n: number): Uint8Array {
  const b = new Uint8Array(n);
  crypto.getRandomValues(b);
  return b;
}
export const toHex = (b: Uint8Array) => [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
export function toBase64Url(b: Uint8Array): string {
  let s = '';
  b.forEach((x) => (s += String.fromCharCode(x)));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function strengthLabel(bits: number): { label: string; level: 0 | 1 | 2 | 3 } {
  if (bits < 40) return { label: 'Weak', level: 0 };
  if (bits < 64) return { label: 'Fair', level: 1 };
  if (bits < 100) return { label: 'Strong', level: 2 };
  return { label: 'Very strong', level: 3 };
}
