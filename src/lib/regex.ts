export type Group = { index: number; name?: string; value: string | undefined };
export type Match = { index: number; end: number; text: string; groups: Group[] };
export type RegexResult = { matches: Match[]; error?: string; truncated?: boolean; replaced?: string };

export const MAX_MATCHES = 5000;

export function runRegex(pattern: string, flags: string, text: string, replacement?: string): RegexResult {
  let re: RegExp;
  try {
    re = new RegExp(pattern, flags.includes('g') ? flags : flags + 'g');
  } catch (e) {
    return { matches: [], error: (e as Error).message };
  }
  const global = flags.includes('g');
  const matches: Match[] = [];
  let truncated = false;
  const names = Object.create(null) as Record<number, string>;
  {
    let idx = 0;
    const rx = /\\.|\[(?:\\.|[^\]])*\]|\((\?<([A-Za-z_$][\w$]*)>|\?[:=!]|\?<[=!])?/g;
    let t: RegExpExecArray | null;
    while ((t = rx.exec(pattern))) {
      if (t[0].startsWith('(') && (t[1] === undefined || t[2])) { idx++; if (t[2]) names[idx] = t[2]; }
    }
  }
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    matches.push({
      index: m.index,
      end: m.index + m[0].length,
      text: m[0],
      groups: m.slice(1).map((v, i) => ({ index: i + 1, name: names[i + 1], value: v })),
    });
    if (m[0] === '') re.lastIndex++;
    if (!global) break;
    if (matches.length >= MAX_MATCHES) { truncated = true; break; }
  }
  let replaced: string | undefined;
  if (replacement !== undefined) {
    replaced = text.replace(new RegExp(pattern, flags), replacement);
  }
  return { matches, truncated, replaced };
}
