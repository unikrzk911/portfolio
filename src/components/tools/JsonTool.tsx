import { useMemo, useState } from 'react';
import { formatJson, type JsonIndent } from '../../lib/json';
import IOLayout from './IOLayout';
import { Segmented, Toggle } from './ui';

const SAMPLE = '{"name":"Unique","skills":["SQL","Python","Snowflake"],"active":true,"yearsExperience":4}';

export default function JsonTool() {
  const [input, setInput] = useState(SAMPLE);
  const [mode, setMode] = useState<'pretty' | 'minify'>('pretty');
  const [indent, setIndent] = useState<JsonIndent>('2');
  const [sortKeys, setSortKeys] = useState(false);
  const { output, error } = useMemo(() => formatJson(input, { minify: mode === 'minify', indent, sortKeys }), [input, mode, indent, sortKeys]);
  return (
    <IOLayout input={input} setInput={setInput} inputLabel="Input JSON" output={output} outputLabel={error ? 'Invalid JSON' : '✓ Valid JSON'} error={error} filename="data.json"
      controls={<>
        <Segmented label="Mode" value={mode} onChange={setMode} options={[{ value: 'pretty', label: 'Pretty' }, { value: 'minify', label: 'Minify' }]} />
        {mode === 'pretty' && <Segmented label="Indent" value={indent} onChange={setIndent} options={[{ value: '2', label: '2 spaces' }, { value: '4', label: '4 spaces' }, { value: 'tab', label: 'Tab' }]} />}
        <Toggle checked={sortKeys} onChange={setSortKeys}>Sort keys</Toggle>
      </>} />
  );
}
