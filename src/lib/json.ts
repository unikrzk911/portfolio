export type JsonIndent = '2' | '4' | 'tab';
export type JsonFormatResult = { output: string; error: string };

export function sortKeysDeep(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeysDeep);
  if (value && typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    return Object.fromEntries(Object.keys(obj).sort().map((k) => [k, sortKeysDeep(obj[k])]));
  }
  return value;
}

/** Adds the line, column and a caret under the failing character when the engine reports a position. */
export function describeJsonError(text: string, error: Error): string {
  const position = /position (\d+)/.exec(error.message);
  if (!position) return error.message;
  const offset = Number(position[1]);
  const before = text.slice(0, offset);
  const line = before.split('\n').length;
  const column = offset - before.lastIndexOf('\n');
  const sourceLine = text.split('\n')[line - 1] ?? '';
  return `${error.message}\n\nLine ${line}, column ${column}:\n${sourceLine}\n${' '.repeat(Math.max(0, column - 1))}^`;
}

export function formatJson(text: string, opts: { minify: boolean; indent: JsonIndent; sortKeys: boolean }): JsonFormatResult {
  if (!text.trim()) return { output: '', error: '' };
  try {
    const parsed = JSON.parse(text);
    const value = opts.sortKeys ? sortKeysDeep(parsed) : parsed;
    const indent = opts.indent === 'tab' ? '\t' : Number(opts.indent);
    return { output: opts.minify ? JSON.stringify(value) : JSON.stringify(value, null, indent), error: '' };
  } catch (e) {
    return { output: '', error: describeJsonError(text, e as Error) };
  }
}
