import { runRegex } from './regex';
self.onmessage = (e: MessageEvent) => {
  const { id, pattern, flags, text, replacement } = e.data;
  (self as unknown as Worker).postMessage({ id, result: runRegex(pattern, flags, text, replacement) });
};
