import { useMemo, useState } from 'react';
import { csvToJson, detectDelimiter, jsonToCsv } from '../../lib/csv';
import IOLayout from './IOLayout';
import { Segmented, Toggle } from './ui';

export default function CsvJsonTool() {
  const [dir, setDir] = useState<'csv2json' | 'json2csv'>('csv2json');
  const [input, setInput] = useState('member_id,state,claims,paid\n1001,NY,4,1280.50\n1002,"New Jersey, NJ",2,310\n1003,CA,0,');
  const [header, setHeader] = useState(true);
  const [typed, setTyped] = useState(true);
  const [delim, setDelim] = useState<'auto' | ',' | ';' | '\t' | '|'>('auto');
  const { output, error } = useMemo(() => {
    if (!input.trim()) return { output: '', error: '' };
    try {
      if (dir === 'csv2json') return { output: JSON.stringify(csvToJson(input, { delimiter: delim === 'auto' ? '' : delim, header, typed }), null, 2), error: '' };
      return { output: jsonToCsv(input, delim === 'auto' ? ',' : delim), error: '' };
    } catch (e) {
      return { output: '', error: (e as Error).message };
    }
  }, [input, dir, header, typed, delim]);
  const detected = dir === 'csv2json' && delim === 'auto' ? detectDelimiter(input) : null;
  return (
    <IOLayout input={input} setInput={setInput} inputLabel={dir === 'csv2json' ? 'CSV' : 'JSON'} output={output} outputLabel={dir === 'csv2json' ? 'JSON' : 'CSV'} error={error}
      filename={dir === 'csv2json' ? 'data.json' : 'data.csv'}
      controls={<>
        <Segmented label="Direction" value={dir} onChange={(d) => { if (!error && output) setInput(output); setDir(d); }} options={[{ value: 'csv2json', label: 'CSV → JSON' }, { value: 'json2csv', label: 'JSON → CSV' }]} />
        <Segmented label="Delimiter" value={delim} onChange={setDelim} options={[{ value: 'auto', label: detected ? `Auto (${detected === '\t' ? 'tab' : detected})` : 'Auto' }, { value: ',', label: ',' }, { value: ';', label: ';' }, { value: '\t', label: 'Tab' }, { value: '|', label: '|' }]} />
        {dir === 'csv2json' && <><Toggle checked={header} onChange={setHeader}>First row is header</Toggle><Toggle checked={typed} onChange={setTyped}>Detect numbers & booleans</Toggle></>}
      </>} />
  );
}
