import { describe, it, expect } from 'vitest';
import { computeDiff, unifiedPatch } from '../src/lib/diff';
import { runRegex } from '../src/lib/regex';
import { generatePassword, passwordEntropy, SETS, generatePassphrase, randomInt } from '../src/lib/password';
import { buildGitignore } from '../src/lib/gitignore';
import { csvToJson, jsonToCsv, parseCsv } from '../src/lib/csv';

describe('diff', () => {
  it('counts added and removed lines', () => {
    const r = computeDiff('alpha\nbeta\ngamma\ndelta', 'alpha\nBETA\ngamma\nepsilon\ndelta');
    expect(r.added).toBe(2);
    expect(r.removed).toBe(1);
    expect(r.unchanged).toBe(3);
    expect(r.rows.map((x) => x.kind)).toEqual(['same', 'mod', 'same', 'add', 'same']);
  });
  it('ignores case and whitespace when asked', () => {
    expect(computeDiff('Foo  bar', 'foo bar', { ignoreCase: true, ignoreWhitespace: true }).identical).toBe(true);
    expect(computeDiff('Foo', 'foo').identical).toBe(false);
  });
  it('ignores blank lines and CRLF', () => {
    expect(computeDiff('a\r\n\r\nb', 'a\nb', { ignoreBlankLines: true }).identical).toBe(true);
  });
  it('produces word-level parts on modified lines', () => {
    const r = computeDiff('the quick fox', 'the slow fox', { level: 'word' });
    const row = r.rows[0];
    expect(row.kind).toBe('mod');
    if (row.kind === 'mod') expect(row.left.parts?.filter((p) => p.changed).map((p) => p.text)).toEqual(['quick']);
  });
  it('keeps right-side line numbers aligned', () => {
    const r = computeDiff('a\nb\nc', 'x\na\nb\nc');
    const same = r.rows.filter((x) => x.kind === 'same');
    expect(same.map((x) => x.kind === 'same' && [x.left.n, x.right.n])).toEqual([[1, 2], [2, 3], [3, 4]]);
  });
  it('handles 10k lines quickly', () => {
    const a = Array.from({ length: 10000 }, (_, i) => `line ${i}`).join('\n');
    const b = a.replace('line 5000', 'changed');
    const t = performance.now();
    const r = computeDiff(a, b);
    expect(r.added).toBe(1);
    expect(performance.now() - t).toBeLessThan(2000);
  });
  it('makes a unified patch', () => {
    expect(unifiedPatch('a\n', 'b\n')).toContain('-a\n+b');
  });
});

describe('regex', () => {
  it('finds matches with groups', () => {
    const r = runRegex('(?<user>\\w+)@(\\w+)\\.io', 'g', 'bob@test.io and amy@x.io');
    expect(r.matches.length).toBe(2);
    expect(r.matches[0].groups[0]).toMatchObject({ name: 'user', value: 'bob' });
    expect(r.matches[0].groups[1]).toMatchObject({ value: 'test' });
  });
  it('reports errors', () => {
    expect(runRegex('(', 'g', 'x').error).toBeTruthy();
  });
  it('handles empty matches without looping', () => {
    expect(runRegex('x*', 'g', 'abc').matches.length).toBe(4);
  });
  it('previews replacement', () => {
    expect(runRegex('(\\w+)@', 'g', 'a@ b@', '[$1]').replaced).toBe('[a] [b]');
  });
});

describe('password', () => {
  it('includes each chosen set and respects length', () => {
    for (let i = 0; i < 200; i++) {
      const p = generatePassword({ length: 8, sets: ['lower', 'upper', 'digits', 'symbols'] });
      expect(p).toHaveLength(8);
      for (const s of ['lower', 'upper', 'digits', 'symbols'] as const) expect([...p].some((c) => SETS[s].includes(c))).toBe(true);
    }
  });
  it('excludes look-alikes', () => {
    for (let i = 0; i < 100; i++) expect(generatePassword({ length: 40, sets: ['lower', 'upper', 'digits'], excludeLookalikes: true })).not.toMatch(/[0Oo1lI]/);
  });
  it('computes entropy', () => {
    expect(Math.round(passwordEntropy({ length: 10, sets: ['digits'] }))).toBe(33);
  });
  it('randomInt is in range', () => {
    for (let i = 0; i < 1000; i++) { const v = randomInt(7); expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThan(7); }
  });
  it('makes passphrases', () => {
    expect(generatePassphrase(4, '-').split('-')).toHaveLength(4);
  });
});

describe('gitignore', () => {
  it('combines and dedupes', () => {
    const out = buildGitignore(['node', 'python']);
    expect(out).toContain('# === Node ===');
    expect(out).toContain('__pycache__/');
    expect(out.split('\n').filter((l) => l === 'dist/').length).toBe(1);
  });
});

describe('csv', () => {
  it('parses quotes and newlines', () => {
    expect(parseCsv('a,b\n"x, y","he said ""hi"""\n')).toEqual([['a', 'b'], ['x, y', 'he said "hi"']]);
  });
  it('round-trips', () => {
    const json = csvToJson('name,age\nAmy,30\n', { typed: true });
    expect(json).toEqual([{ name: 'Amy', age: 30 }]);
    expect(jsonToCsv(JSON.stringify(json))).toBe('name,age\nAmy,30');
  });
});

import { formatJson } from '../src/lib/json';
import { encodeBase64, decodeBase64 } from '../src/lib/base64';

describe('json', () => {
  it('formats, minifies and sorts keys', () => {
    expect(formatJson('{"b":1,"a":2}', { minify: true, indent: '2', sortKeys: true }).output).toBe('{"a":2,"b":1}');
    expect(formatJson('{"a":1}', { minify: false, indent: '2', sortKeys: false }).output).toBe('{\n  "a": 1\n}');
  });
  it('points at the error position', () => {
    expect(formatJson('{"a":1,}', { minify: false, indent: '2', sortKeys: false }).error).toContain('Line 1, column 8');
  });
});

describe('base64', () => {
  it('round-trips UTF-8 and URL-safe output', () => {
    const text = 'Every record tells a story. 📊';
    expect(decodeBase64(encodeBase64(text))).toBe(text);
    expect(decodeBase64(encodeBase64(text, true))).toBe(text);
    expect(encodeBase64('??>', true)).not.toMatch(/[+/=]/);
  });
  it('rejects invalid input', () => {
    expect(() => decodeBase64('%%%')).toThrow();
  });
});
