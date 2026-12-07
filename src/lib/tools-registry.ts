export type ToolCategory = 'Text & Code' | 'Security & Secrets' | 'Encoding & Data';

export type ToolMeta = {
  slug: string;
  name: string;
  summary: string;
  description: string;
  category: ToolCategory;
  featured?: boolean;
};

export const categories: ToolCategory[] = ['Text & Code', 'Security & Secrets', 'Encoding & Data'];

export const tools: ToolMeta[] = [
  { slug: 'diff', name: 'Text / Config Diff', category: 'Text & Code', featured: true,
    summary: 'Compare two texts by line, word or character.',
    description: 'Compare two blocks of text or config side by side or unified, with line, word and character level highlighting.' },
  { slug: 'regex', name: 'Regex Tester', category: 'Text & Code', featured: true,
    summary: 'Live matching, capture groups and replace preview.',
    description: 'Test JavaScript regular expressions live with highlighted matches, capture groups, replace preview and a cheat sheet.' },
  { slug: 'password', name: 'Password / Secret Generator', category: 'Security & Secrets', featured: true,
    summary: 'Strong passwords, passphrases and tokens via Web Crypto.',
    description: 'Generate cryptographically strong passwords, passphrases, hex secrets and URL-safe tokens in your browser.' },
  { slug: 'gitignore', name: '.gitignore Generator', category: 'Text & Code', featured: true,
    summary: 'Combine ignore templates for any stack.',
    description: 'Combine .gitignore templates for languages, frameworks, editors and operating systems into one clean file.' },
  { slug: 'json', name: 'JSON Formatter & Validator', category: 'Encoding & Data',
    summary: 'Pretty-print, minify and validate JSON.',
    description: 'Format, minify and validate JSON with clear error positions and key sorting.' },
  { slug: 'csv-json', name: 'CSV ↔ JSON Converter', category: 'Encoding & Data',
    summary: 'Convert between CSV and JSON arrays.',
    description: 'Convert CSV to a JSON array of objects and back, with delimiter detection and quoted fields.' },
  { slug: 'base64', name: 'Base64 Encoder / Decoder', category: 'Encoding & Data',
    summary: 'Encode and decode Base64 (UTF-8 safe).',
    description: 'Encode text to Base64 or Base64URL and decode it back, with full UTF-8 support.' },
];

export const getTool = (slug: string) => tools.find((t) => t.slug === slug);
