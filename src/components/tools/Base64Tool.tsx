import { useMemo, useState } from 'react';
import { decodeBase64, encodeBase64 } from '../../lib/base64';
import IOLayout from './IOLayout';
import { Segmented, Toggle } from './ui';

type Direction = 'encode' | 'decode';

function convert(input: string, direction: Direction, urlSafe: boolean) {
  try {
    const output = direction === 'encode' ? encodeBase64(input, urlSafe) : input ? decodeBase64(input) : '';
    return { output, error: '' };
  } catch {
    return { output: '', error: 'Not valid Base64, or the decoded bytes are not UTF-8 text.' };
  }
}

export default function Base64Tool() {
  const [direction, setDirection] = useState<Direction>('encode');
  const [urlSafe, setUrlSafe] = useState(false);
  const [input, setInput] = useState('Every record tells a story. 📊');
  const { output, error } = useMemo(() => convert(input, direction, urlSafe), [input, direction, urlSafe]);

  const switchDirection = (next: Direction) => {
    if (!error) setInput(output);
    setDirection(next);
  };

  return (
    <IOLayout input={input} setInput={setInput} inputLabel={direction === 'encode' ? 'Text' : 'Base64'} output={output} outputLabel={direction === 'encode' ? 'Base64' : 'Text'} error={error}
      controls={<>
        <Segmented label="Direction" value={direction} onChange={switchDirection} options={[{ value: 'encode', label: 'Encode' }, { value: 'decode', label: 'Decode' }]} />
        {direction === 'encode' && <Toggle checked={urlSafe} onChange={setUrlSafe}>URL-safe (Base64URL)</Toggle>}
      </>} />
  );
}
