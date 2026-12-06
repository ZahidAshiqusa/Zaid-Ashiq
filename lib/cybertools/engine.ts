export type CyberCategory =
  | 'Encoding & Data'
  | 'Ciphers & XOR'
  | 'Crypto & Hashing'
  | 'Compression'
  | 'Web & Parsing'
  | 'Forensics & Analysis';

export interface CyberParamDef {
  key: string;
  label: string;
  type: 'text' | 'number' | 'select';
  defaultValue: string;
  placeholder?: string;
  options?: { value: string; label: string }[];
}

export interface CyberOperation {
  id: string;
  name: string;
  category: CyberCategory;
  description: string;
  sampleInput: string;
  params?: CyberParamDef[];
}

export interface RecipeStep {
  opId: string;
  params: Record<string, string>;
}

export const CYBER_OPERATIONS: CyberOperation[] = [
  // ENCODING & DATA
  {
    id: 'to-base64',
    name: 'To Base64',
    category: 'Encoding & Data',
    description: 'Encode UTF-8 text or payloads into standard RFC 4648 Base64.',
    sampleInput: 'Zaid Ashiq CyberTools Workbench',
  },
  {
    id: 'from-base64',
    name: 'From Base64',
    category: 'Encoding & Data',
    description: 'Decode Base64 (standard or URL-safe) back into clean UTF-8 text.',
    sampleInput: 'WmFpZCBBc2hpcSBDeWJlclRvb2xzIFdvcmtiZW5jaA==',
  },
  {
    id: 'to-base32',
    name: 'To Base32',
    category: 'Encoding & Data',
    description: 'Encode text into RFC 4648 Base32 uppercase alphabet.',
    sampleInput: 'CyberTools 2026',
  },
  {
    id: 'from-base32',
    name: 'From Base32',
    category: 'Encoding & Data',
    description: 'Decode RFC 4648 Base32 strings back into readable UTF-8 text.',
    sampleInput: 'IN4WEYLSLRXW63DTEAZDAMRW',
  },
  {
    id: 'to-hex',
    name: 'To Hex',
    category: 'Encoding & Data',
    description: 'Convert UTF-8 bytes into hexadecimal representation with configurable delimiter.',
    sampleInput: 'CyberTools',
    params: [
      {
        key: 'delimiter',
        label: 'Delimiter',
        type: 'select',
        defaultValue: ' ',
        options: [
          { value: ' ', label: 'Space' },
          { value: '', label: 'None' },
          { value: ':', label: 'Colon (:)' },
          { value: '\\x', label: 'Escaped (\\x)' },
        ],
      },
    ],
  },
  {
    id: 'from-hex',
    name: 'From Hex',
    category: 'Encoding & Data',
    description: 'Decode space, colon, or 0x/\\x delimited hex strings back into UTF-8 text.',
    sampleInput: '43 79 62 65 72 54 6f 6f 6c 73',
  },
  {
    id: 'to-hex-dump',
    name: 'To Hex Dump',
    category: 'Encoding & Data',
    description: 'Generate classic 16-byte canonical offset + hex + ASCII hexdump view.',
    sampleInput: 'Zaid Ashiq CyberTools — Canonical 16-byte Hex Dump Inspection!',
  },
  {
    id: 'to-binary',
    name: 'To Binary',
    category: 'Encoding & Data',
    description: 'Encode UTF-8 text into 8-bit space-separated binary octets.',
    sampleInput: 'Zaid',
  },
  {
    id: 'from-binary',
    name: 'From Binary',
    category: 'Encoding & Data',
    description: 'Decode 8-bit binary sequences back into UTF-8 text.',
    sampleInput: '01011010 01100001 01101001 01100100',
  },
  {
    id: 'to-morse',
    name: 'To Morse Code',
    category: 'Encoding & Data',
    description: 'Translate alphanumeric text into International Morse Code dots and dashes.',
    sampleInput: 'SOS CYBERTOOLS 2026',
  },
  {
    id: 'from-morse',
    name: 'From Morse Code',
    category: 'Encoding & Data',
    description: 'Decode International Morse Code (words separated by /) back into text.',
    sampleInput: '... --- ... / -.-. -.-- -... . .-.',
  },
  {
    id: 'to-charcode',
    name: 'To Charcode (Decimal)',
    category: 'Encoding & Data',
    description: 'Convert each UTF-8 byte into decimal character codes.',
    sampleInput: 'Hello',
  },
  {
    id: 'from-charcode',
    name: 'From Charcode (Decimal)',
    category: 'Encoding & Data',
    description: 'Decode space or comma-separated decimal character codes into text.',
    sampleInput: '72 101 108 108 111',
  },

  // CIPHERS & XOR
  {
    id: 'rot13',
    name: 'ROT13 Cipher',
    category: 'Ciphers & XOR',
    description: 'Rotate Latin letters by 13 positions (symmetric encode & decode).',
    sampleInput: 'PloreGbbyf ol Mnvq Nfuvd',
  },
  {
    id: 'caesar-cipher',
    name: 'Caesar Shift Cipher',
    category: 'Ciphers & XOR',
    description: 'Shift alphabet letters by any custom positive or negative offset (1–25).',
    sampleInput: 'Attack at dawn',
    params: [
      {
        key: 'shift',
        label: 'Shift Amount (-25 to 25)',
        type: 'number',
        defaultValue: '3',
        placeholder: '3',
      },
    ],
  },
  {
    id: 'atbash',
    name: 'Atbash Cipher',
    category: 'Ciphers & XOR',
    description: 'Mirror A↔Z and a↔z substitution cipher.',
    sampleInput: 'Zaid Ashiq',
  },
  {
    id: 'vigenere-encode',
    name: 'Vigenere Encode',
    category: 'Ciphers & XOR',
    description: 'Encrypt alphabetic text using a repeating polyalphabetic keyword.',
    sampleInput: 'Meet at Lahore station',
    params: [
      {
        key: 'key',
        label: 'Keyword',
        type: 'text',
        defaultValue: 'CYBER',
        placeholder: 'Enter keyword',
      },
    ],
  },
  {
    id: 'vigenere-decode',
    name: 'Vigenere Decode',
    category: 'Ciphers & XOR',
    description: 'Decrypt Vigenere ciphertext using the matching keyword.',
    sampleInput: 'Ocfk rv Jciqpg uvrrmqp',
    params: [
      {
        key: 'key',
        label: 'Keyword',
        type: 'text',
        defaultValue: 'CYBER',
        placeholder: 'Enter keyword',
      },
    ],
  },
  {
    id: 'xor',
    name: 'XOR Cipher',
    category: 'Ciphers & XOR',
    description: 'Apply bitwise XOR against a UTF-8 or Hex key; output as Hex or UTF-8.',
    sampleInput: 'Secret payload for XOR test',
    params: [
      {
        key: 'key',
        label: 'XOR Key (UTF-8 or 0xHex)',
        type: 'text',
        defaultValue: '0x2A',
        placeholder: '0x2A or key',
      },
      {
        key: 'outputFormat',
        label: 'Output Format',
        type: 'select',
        defaultValue: 'hex',
        options: [
          { value: 'hex', label: 'Hex' },
          { value: 'utf8', label: 'UTF-8 Text' },
        ],
      },
    ],
  },
  {
    id: 'xor-brute-force',
    name: 'XOR Single-Byte Brute Force',
    category: 'Ciphers & XOR',
    description: 'Test all 255 single-byte XOR keys on a Hex input and rank printable candidates.',
    sampleInput: '70 4b 43 4e 0a 6b 59 42 43 5b',
  },
  {
    id: 'reverse',
    name: 'Reverse Text / Lines',
    category: 'Ciphers & XOR',
    description: 'Reverse characters across the entire payload or line-by-line.',
    sampleInput: 'slooTrebyC qihsA diaZ',
    params: [
      {
        key: 'mode',
        label: 'Mode',
        type: 'select',
        defaultValue: 'characters',
        options: [
          { value: 'characters', label: 'By Character' },
          { value: 'lines', label: 'By Line' },
        ],
      },
    ],
  },

  // CRYPTO & HASHING
  {
    id: 'sha256',
    name: 'SHA-256 Hash',
    category: 'Crypto & Hashing',
    description: 'Compute cryptographic SHA-256 digest via Web Crypto API.',
    sampleInput: 'Zaid Ashiq CyberTools',
  },
  {
    id: 'sha512',
    name: 'SHA-512 Hash',
    category: 'Crypto & Hashing',
    description: 'Compute 512-bit SHA-512 cryptographic digest.',
    sampleInput: 'Zaid Ashiq CyberTools',
  },
  {
    id: 'sha384',
    name: 'SHA-384 Hash',
    category: 'Crypto & Hashing',
    description: 'Compute 384-bit SHA-384 cryptographic digest.',
    sampleInput: 'Zaid Ashiq CyberTools',
  },
  {
    id: 'sha1',
    name: 'SHA-1 Hash',
    category: 'Crypto & Hashing',
    description: 'Compute legacy 160-bit SHA-1 checksum for file verification.',
    sampleInput: 'Zaid Ashiq CyberTools',
  },
  {
    id: 'hmac-sha256',
    name: 'HMAC-SHA256 Sign',
    category: 'Crypto & Hashing',
    description: 'Compute keyed-hash message authentication code using HMAC-SHA256.',
    sampleInput: '{"order":"ALM-2026","amount":140000}',
    params: [
      {
        key: 'secret',
        label: 'Secret Key',
        type: 'text',
        defaultValue: 'zaid-secret-key',
        placeholder: 'Signing key',
      },
    ],
  },
  {
    id: 'aes-encrypt',
    name: 'AES-256-GCM Encrypt',
    category: 'Crypto & Hashing',
    description: 'Encrypt text with PBKDF2-derived AES-256-GCM authenticated encryption (outputs JSON package).',
    sampleInput: 'Confidential operational note',
    params: [
      {
        key: 'passphrase',
        label: 'Passphrase',
        type: 'text',
        defaultValue: 'strong-passphrase-2026',
        placeholder: 'Encryption passphrase',
      },
    ],
  },
  {
    id: 'aes-decrypt',
    name: 'AES-256-GCM Decrypt',
    category: 'Crypto & Hashing',
    description: 'Decrypt a CyberTools AES-256-GCM JSON package using the matching passphrase.',
    sampleInput: '',
    params: [
      {
        key: 'passphrase',
        label: 'Passphrase',
        type: 'text',
        defaultValue: 'strong-passphrase-2026',
        placeholder: 'Decryption passphrase',
      },
    ],
  },

  // COMPRESSION
  {
    id: 'gzip-compress',
    name: 'Gzip Compress (Base64)',
    category: 'Compression',
    description: 'Compress text using native Gzip stream and output Base64 payload.',
    sampleInput: 'CyberTools Gzip compression test — repeating repeating repeating payload data!',
  },
  {
    id: 'gzip-decompress',
    name: 'Gzip Decompress (Base64)',
    category: 'Compression',
    description: 'Decompress a Base64-encoded Gzip payload back to UTF-8 text.',
    sampleInput: '',
  },

  // WEB & PARSING
  {
    id: 'url-encode',
    name: 'URL Encode',
    category: 'Web & Parsing',
    description: 'Percent-encode URI components safely for query strings and links.',
    sampleInput: 'https://zaidashiq.dev/search?q=Al Mumtaz & Lahore',
  },
  {
    id: 'url-decode',
    name: 'URL Decode',
    category: 'Web & Parsing',
    description: 'Decode percent-encoded URI strings back to human-readable text.',
    sampleInput: 'https%3A%2F%2Fzaidashiq.dev%2Fsearch%3Fq%3DAl%20Mumtaz%20%26%20Lahore',
  },
  {
    id: 'html-encode',
    name: 'HTML Entity Encode',
    category: 'Web & Parsing',
    description: 'Escape <, >, &, quotes, and apostrophes to safe HTML entities.',
    sampleInput: '<script>alert("Zaid & Studio")</script>',
  },
  {
    id: 'html-decode',
    name: 'HTML Entity Decode',
    category: 'Web & Parsing',
    description: 'Unescape named and numeric HTML entities back into characters.',
    sampleInput: '&lt;div class=&quot;studio&quot;&gt;Zaid &amp; Tools&lt;/div&gt;',
  },
  {
    id: 'jwt-decode',
    name: 'JWT Inspector',
    category: 'Web & Parsing',
    description: 'Decode JSON Web Token header and claims payload without leaking secrets.',
    sampleInput:
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJaYWlkIEFzaGlxIiwicm9sZSI6IkVuZ2luZWVyIiwiY29udGFjdCI6Iis5MjMyOTk5MzExOSJ9.demo_sig',
  },
  {
    id: 'json-beautify',
    name: 'JSON Beautify',
    category: 'Web & Parsing',
    description: 'Validate and format minified JSON with crisp 2-space indentation.',
    sampleInput: '{"studio":"CyberTools","developer":"Zaid Ashiq","tools":41}',
  },
  {
    id: 'json-minify',
    name: 'JSON Minify',
    category: 'Web & Parsing',
    description: 'Strip whitespace and compact JSON payloads onto a single line.',
    sampleInput: '{\n  "studio": "CyberTools",\n  "developer": "Zaid Ashiq"\n}',
  },
  {
    id: 'defang-url',
    name: 'Defang URL / IP',
    category: 'Web & Parsing',
    description: 'Safely neutralize links and domains (hxxp, [.]) for incident reports.',
    sampleInput: 'Check suspicious link https://example.com/login from 203.0.113.45',
  },
  {
    id: 'fang-url',
    name: 'Fang URL / IP',
    category: 'Web & Parsing',
    description: 'Restore defanged URLs (hxxp -> http, [.] -> .) back to standard syntax.',
    sampleInput: 'hxxps://example[.]com/login from 203[.]0[.]113[.]45',
  },

  // FORENSICS & ANALYSIS
  {
    id: 'magic-detect',
    name: 'Magic Format Detector',
    category: 'Forensics & Analysis',
    description: 'Automatically identify likely encodings (Base64, Hex, JWT, Binary, Morse, URL, JSON) and preview decodings.',
    sampleInput: 'WmFpZCBBc2hpcSBDeWJlclRvb2xzIFdvcmtiZW5jaA==',
  },
  {
    id: 'entropy-analysis',
    name: 'Shannon Entropy & Byte Stats',
    category: 'Forensics & Analysis',
    description: 'Measure Shannon entropy (0–8 bits/byte), unique byte distribution, and randomness verdict.',
    sampleInput: 'Zaid Ashiq CyberTools Workbench 2026! #9f8a7b6c5d4e',
  },
  {
    id: 'extract-urls',
    name: 'Extract URLs',
    category: 'Forensics & Analysis',
    description: 'Extract all unique HTTP/HTTPS links from raw logs or text dumps.',
    sampleInput:
      'Logs: visited https://zaidashiq.dev/xtools and http://example.org/docs?v=2 (dup https://zaidashiq.dev/xtools)',
  },
  {
    id: 'extract-ips',
    name: 'Extract IPv4 Addresses',
    category: 'Forensics & Analysis',
    description: 'Pull all valid unique IPv4 addresses from server logs or alerts.',
    sampleInput: 'Connections from 192.168.1.10, 8.8.8.8, invalid 999.1.1.1, and 203.0.113.42',
  },
  {
    id: 'extract-emails',
    name: 'Extract Email Addresses',
    category: 'Forensics & Analysis',
    description: 'Find all unique email addresses inside logs, headers, or documents.',
    sampleInput: 'Reach zaid@zaidashiq.dev or support@almumtaz.pk for assistance.',
  },
  {
    id: 'regex-match',
    name: 'Regex Match Extractor',
    category: 'Forensics & Analysis',
    description: 'Run regular expressions against text and extract all matches.',
    sampleInput: 'Orders: ALM-1001, ALM-1042, POS-8891',
    params: [
      {
        key: 'pattern',
        label: 'Regex Pattern',
        type: 'text',
        defaultValue: '[A-Z]{3}-\\d{4}',
        placeholder: 'Regular expression',
      },
      {
        key: 'flags',
        label: 'Flags',
        type: 'text',
        defaultValue: 'g',
        placeholder: 'gim',
      },
    ],
  },
  {
    id: 'strings-extract',
    name: 'Extract Printable Strings',
    category: 'Forensics & Analysis',
    description: 'Extract contiguous ASCII printable runs of minimum length (like Unix strings).',
    sampleInput: 'ELF\x00\x01\x02ZaidAshiqStudio\x00\x00\x03/api/health\x00hi',
    params: [
      {
        key: 'minLength',
        label: 'Min Length',
        type: 'number',
        defaultValue: '4',
        placeholder: '4',
      },
    ],
  },
];

export const CYBER_OP_ALIASES: Record<string, string> = {
  base64: 'to-base64',
  base64encode: 'to-base64',
  base64decode: 'from-base64',
  hex: 'to-hex',
  hexdump: 'to-hex-dump',
  binary: 'to-binary',
  morse: 'to-morse',
  caesar: 'caesar-cipher',
  vigenere: 'vigenere-encode',
  aes: 'aes-encrypt',
  gzip: 'gzip-compress',
  jwt: 'jwt-decode',
  json: 'json-beautify',
  entropy: 'entropy-analysis',
  magic: 'magic-detect',
  defang: 'defang-url',
  urls: 'extract-urls',
  ips: 'extract-ips',
  emails: 'extract-emails',
  regex: 'regex-match',
};

export function resolveCyberOpBySlug(slug: string): CyberOperation | null {
  const normalized = slug.trim().toLowerCase();
  if (!normalized) return null;
  const compact = normalized.replace(/[^a-z0-9]/g, '');
  const mapped = CYBER_OP_ALIASES[normalized] ?? CYBER_OP_ALIASES[compact];
  if (mapped) {
    const found = CYBER_OPERATIONS.find((op) => op.id === mapped);
    if (found) return found;
  }
  return (
    CYBER_OPERATIONS.find((op) => op.id.toLowerCase() === normalized) ??
    CYBER_OPERATIONS.find((op) => op.id.replace(/-/g, '').toLowerCase() === compact) ??
    null
  );
}

// --- Encoding Helpers ---

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function bytesToBase64(bytes: Uint8Array): string {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(bytes).toString('base64');
  }
  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin);
}

function base64ToBytes(b64: string): Uint8Array {
  const clean = b64.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
  const padded = clean + '='.repeat((4 - (clean.length % 4)) % 4);
  if (typeof Buffer !== 'undefined') {
    return new Uint8Array(Buffer.from(padded, 'base64'));
  }
  const bin = atob(padded);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

function toBase32(bytes: Uint8Array): string {
  let bits = 0;
  let value = 0;
  let output = '';
  for (let i = 0; i < bytes.length; i++) {
    value = (value << 8) | bytes[i];
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }
  while (output.length % 8 !== 0) {
    output += '=';
  }
  return output;
}

function fromBase32(input: string): Uint8Array {
  const clean = input.toUpperCase().replace(/=+$/g, '').replace(/\s+/g, '');
  let bits = 0;
  let value = 0;
  const out: number[] = [];
  for (const ch of clean) {
    const idx = BASE32_ALPHABET.indexOf(ch);
    if (idx === -1) {
      throw new Error(`Invalid Base32 character: "${ch}"`);
    }
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return new Uint8Array(out);
}

function parseHexToBytes(input: string): Uint8Array {
  const cleaned = input
    .replace(/0x/gi, '')
    .replace(/\\x/gi, '')
    .replace(/[^0-9a-fA-F]/g, '');
  if (cleaned.length === 0) return new Uint8Array();
  if (cleaned.length % 2 !== 0) {
    throw new Error('Hex input must have an even number of hex digits.');
  }
  const out = new Uint8Array(cleaned.length / 2);
  for (let i = 0; i < cleaned.length; i += 2) {
    out[i / 2] = parseInt(cleaned.slice(i, i + 2), 16);
  }
  return out;
}

const MORSE_MAP: Record<string, string> = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.',
  G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..',
  M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.',
  S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-',
  Y: '-.--', Z: '--..', '0': '-----', '1': '.----', '2': '..---',
  '3': '...--', '4': '....-', '5': '.....', '6': '-....', '7': '--...',
  '8': '---..', '9': '----.', '.': '.-.-.-', ',': '--..--', '?': '..--..',
  '-': '-....-', '/': '-..-.',
};

const REVERSE_MORSE: Record<string, string> = Object.fromEntries(
  Object.entries(MORSE_MAP).map(([k, v]) => [v, k]),
);

function shiftCaesar(input: string, shift: number): string {
  const s = ((shift % 26) + 26) % 26;
  return input.replace(/[a-zA-Z]/g, (ch) => {
    const base = ch <= 'Z' ? 65 : 97;
    return String.fromCharCode(((ch.charCodeAt(0) - base + s) % 26) + base);
  });
}

function vigenereTransform(input: string, rawKey: string, decrypt: boolean): string {
  const key = rawKey.toUpperCase().replace(/[^A-Z]/g, '');
  if (!key) throw new Error('Vigenere keyword must contain at least one letter (A–Z).');
  let ki = 0;
  return input.replace(/[a-zA-Z]/g, (ch) => {
    const base = ch <= 'Z' ? 65 : 97;
    const kShift = key.charCodeAt(ki % key.length) - 65;
    ki++;
    const delta = decrypt ? 26 - kShift : kShift;
    return String.fromCharCode(((ch.charCodeAt(0) - base + delta) % 26) + base);
  });
}

export function calculateShannonEntropy(input: string): {
  entropy: number;
  bytes: number;
  uniqueBytes: number;
  verdict: string;
} {
  const bytes = encoder.encode(input);
  if (bytes.length === 0) {
    return { entropy: 0, bytes: 0, uniqueBytes: 0, verdict: 'Empty input' };
  }
  const freq = new Map<number, number>();
  for (const b of bytes) {
    freq.set(b, (freq.get(b) ?? 0) + 1);
  }
  let entropy = 0;
  for (const count of freq.values()) {
    const p = count / bytes.length;
    entropy -= p * Math.log2(p);
  }
  const rounded = Number(entropy.toFixed(4));
  let verdict = 'Low entropy (structured plain text or repetitive data)';
  if (rounded >= 7.2) {
    verdict = 'Very high entropy (likely encrypted, compressed, or random binary)';
  } else if (rounded >= 5.0) {
    verdict = 'Moderate-high entropy (encoded data, Base64, or dense prose)';
  } else if (rounded >= 3.2) {
    verdict = 'Standard English / source code entropy range';
  }
  return {
    entropy: rounded,
    bytes: bytes.length,
    uniqueBytes: freq.size,
    verdict,
  };
}

async function digestHex(
  input: string,
  algo: 'SHA-1' | 'SHA-256' | 'SHA-384' | 'SHA-512',
): Promise<string> {
  const hashBuffer = await crypto.subtle.digest(algo, encoder.encode(input));
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function hmacSha256Hex(input: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(input));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function deriveAesKey(passphrase: string, salt: Uint8Array): Promise<CryptoKey> {
  const keyMat = await crypto.subtle.importKey(
    'raw',
    encoder.encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey'],
  );
  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt as BufferSource,
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMat,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

async function aesGcmEncrypt(plaintext: string, passphrase: string): Promise<string> {
  if (!passphrase) throw new Error('Passphrase is required for AES-256-GCM encryption.');
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveAesKey(passphrase, salt);
  const cipherBuf = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    encoder.encode(plaintext),
  );
  return JSON.stringify(
    {
      alg: 'AES-256-GCM',
      kdf: 'PBKDF2-SHA256-100k',
      salt: bytesToBase64(salt),
      iv: bytesToBase64(iv),
      ciphertext: bytesToBase64(new Uint8Array(cipherBuf)),
    },
    null,
    2,
  );
}

async function aesGcmDecrypt(payload: string, passphrase: string): Promise<string> {
  if (!passphrase) throw new Error('Passphrase is required for AES-256-GCM decryption.');
  if (!payload.trim()) throw new Error('Paste a CyberTools AES-256-GCM JSON package to decrypt.');
  let parsed: { salt?: string; iv?: string; ciphertext?: string };
  try {
    parsed = JSON.parse(payload);
  } catch {
    throw new Error('Input is not a valid JSON AES-GCM package.');
  }
  if (!parsed.salt || !parsed.iv || !parsed.ciphertext) {
    throw new Error('AES-GCM JSON package must include salt, iv, and ciphertext.');
  }
  const salt = base64ToBytes(parsed.salt);
  const iv = base64ToBytes(parsed.iv);
  const ciphertext = base64ToBytes(parsed.ciphertext);
  const key = await deriveAesKey(passphrase, salt);
  try {
    const plainBuf = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: iv as BufferSource },
      key,
      ciphertext as BufferSource,
    );
    return decoder.decode(plainBuf);
  } catch {
    throw new Error('Decryption failed — wrong passphrase or corrupted ciphertext.');
  }
}

async function gzipCompressBase64(input: string): Promise<string> {
  if (typeof CompressionStream === 'undefined') {
    throw new Error('CompressionStream is not supported in this runtime.');
  }
  const stream = new Blob([encoder.encode(input)])
    .stream()
    .pipeThrough(new CompressionStream('gzip'));
  const ab = await new Response(stream).arrayBuffer();
  return bytesToBase64(new Uint8Array(ab));
}

async function gzipDecompressBase64(input: string): Promise<string> {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('DecompressionStream is not supported in this runtime.');
  }
  if (!input.trim()) throw new Error('Paste a Base64-encoded Gzip payload to decompress.');
  const compressed = base64ToBytes(input);
  const stream = new Blob([compressed as BlobPart])
    .stream()
    .pipeThrough(new DecompressionStream('gzip'));
  const ab = await new Response(stream).arrayBuffer();
  return decoder.decode(ab);
}

export async function runCyberOperation(
  opId: string,
  input: string,
  params: Record<string, string> = {},
): Promise<string> {
  switch (opId) {
    case 'to-base64':
      return bytesToBase64(encoder.encode(input));

    case 'from-base64': {
      if (!input.trim()) return '';
      return decoder.decode(base64ToBytes(input));
    }

    case 'to-base32':
      return toBase32(encoder.encode(input));

    case 'from-base32': {
      if (!input.trim()) return '';
      return decoder.decode(fromBase32(input));
    }

    case 'to-hex': {
      const delimiter = params.delimiter ?? ' ';
      const bytes = encoder.encode(input);
      if (delimiter === '\\x') {
        return Array.from(bytes)
          .map((b) => `\\x${b.toString(16).padStart(2, '0')}`)
          .join('');
      }
      return Array.from(bytes)
        .map((b) => b.toString(16).padStart(2, '0'))
        .join(delimiter);
    }

    case 'from-hex':
      return decoder.decode(parseHexToBytes(input));

    case 'to-hex-dump': {
      const bytes = encoder.encode(input);
      const lines: string[] = [];
      for (let i = 0; i < bytes.length; i += 16) {
        const chunk = bytes.slice(i, i + 16);
        const offset = i.toString(16).padStart(8, '0');
        const hexParts = Array.from(chunk).map((b) => b.toString(16).padStart(2, '0'));
        const left = hexParts.slice(0, 8).join(' ').padEnd(23, ' ');
        const right = hexParts.slice(8, 16).join(' ').padEnd(23, ' ');
        const ascii = Array.from(chunk)
          .map((b) => (b >= 32 && b <= 126 ? String.fromCharCode(b) : '.'))
          .join('');
        lines.push(`${offset}  ${left}  ${right}  |${ascii}|`);
      }
      return lines.join('\n');
    }

    case 'to-binary':
      return Array.from(encoder.encode(input))
        .map((b) => b.toString(2).padStart(8, '0'))
        .join(' ');

    case 'from-binary': {
      const bits = input.replace(/[^01]/g, '');
      if (bits.length === 0) return '';
      if (bits.length % 8 !== 0) {
        throw new Error('Binary string length must be a multiple of 8 bits.');
      }
      const bytes = new Uint8Array(bits.length / 8);
      for (let i = 0; i < bits.length; i += 8) {
        bytes[i / 8] = parseInt(bits.slice(i, i + 8), 2);
      }
      return decoder.decode(bytes);
    }

    case 'to-morse':
      return input
        .toUpperCase()
        .split(/\s+/)
        .filter(Boolean)
        .map((word) =>
          word
            .split('')
            .map((ch) => MORSE_MAP[ch] ?? ch)
            .join(' '),
        )
        .join(' / ');

    case 'from-morse':
      return input
        .trim()
        .split(/\s*\/\s*/)
        .map((word) =>
          word
            .trim()
            .split(/\s+/)
            .map((code) => REVERSE_MORSE[code] ?? code)
            .join(''),
        )
        .join(' ');

    case 'to-charcode':
      return Array.from(encoder.encode(input)).join(' ');

    case 'from-charcode': {
      const parts = input
        .trim()
        .split(/[\s,]+/)
        .filter(Boolean);
      const bytes = new Uint8Array(parts.length);
      for (let i = 0; i < parts.length; i++) {
        const n = Number(parts[i]);
        if (!Number.isInteger(n) || n < 0 || n > 255) {
          throw new Error(`Invalid byte code: "${parts[i]}"`);
        }
        bytes[i] = n;
      }
      return decoder.decode(bytes);
    }

    case 'rot13':
      return shiftCaesar(input, 13);

    case 'caesar-cipher': {
      const shift = Number.parseInt(params.shift ?? '3', 10);
      if (Number.isNaN(shift)) throw new Error('Shift must be an integer.');
      return shiftCaesar(input, shift);
    }

    case 'atbash':
      return input.replace(/[a-zA-Z]/g, (ch) => {
        const isUpper = ch <= 'Z';
        const base = isUpper ? 65 : 97;
        return String.fromCharCode(base + (25 - (ch.charCodeAt(0) - base)));
      });

    case 'vigenere-encode':
      return vigenereTransform(input, params.key ?? 'CYBER', false);

    case 'vigenere-decode':
      return vigenereTransform(input, params.key ?? 'CYBER', true);

    case 'xor': {
      const rawKey = (params.key ?? '0x2A').trim();
      if (!rawKey) throw new Error('XOR key cannot be empty.');
      const keyBytes = rawKey.toLowerCase().startsWith('0x')
        ? parseHexToBytes(rawKey)
        : encoder.encode(rawKey);
      if (keyBytes.length === 0) throw new Error('Invalid XOR key.');
      const dataBytes = encoder.encode(input);
      const out = new Uint8Array(dataBytes.length);
      for (let i = 0; i < dataBytes.length; i++) {
        out[i] = dataBytes[i] ^ keyBytes[i % keyBytes.length];
      }
      if ((params.outputFormat ?? 'hex') === 'utf8') {
        return decoder.decode(out);
      }
      return Array.from(out)
        .map((b) => b.toString(16).padStart(2, '0'))
        .join(' ');
    }

    case 'xor-brute-force': {
      const cipher = parseHexToBytes(input);
      if (cipher.length === 0) return 'Enter Hex bytes to brute-force single-byte XOR keys.';
      const scored: { key: number; score: number; text: string }[] = [];
      for (let k = 1; k <= 255; k++) {
        const plain = new Uint8Array(cipher.length);
        let printable = 0;
        let alphaSpace = 0;
        for (let i = 0; i < cipher.length; i++) {
          const b = cipher[i] ^ k;
          plain[i] = b;
          if ((b >= 32 && b <= 126) || b === 10 || b === 13) printable++;
          if ((b >= 65 && b <= 90) || (b >= 97 && b <= 122) || b === 32) alphaSpace++;
        }
        const ratio = printable / cipher.length;
        if (ratio >= 0.85) {
          scored.push({
            key: k,
            score: ratio * 100 + (alphaSpace / cipher.length) * 50,
            text: decoder.decode(plain),
          });
        }
      }
      scored.sort((a, b) => b.score - a.score);
      if (scored.length === 0) {
        return 'No highly printable single-byte XOR candidates found.';
      }
      return scored
        .slice(0, 12)
        .map(
          (item) =>
            `Key 0x${item.key.toString(16).padStart(2, '0')} (${String(item.key).padStart(3, ' ')}): ${item.text}`,
        )
        .join('\n');
    }

    case 'reverse': {
      if ((params.mode ?? 'characters') === 'lines') {
        return input.split('\n').reverse().join('\n');
      }
      return Array.from(input).reverse().join('');
    }

    case 'sha256':
      return digestHex(input, 'SHA-256');

    case 'sha512':
      return digestHex(input, 'SHA-512');

    case 'sha384':
      return digestHex(input, 'SHA-384');

    case 'sha1':
      return digestHex(input, 'SHA-1');

    case 'hmac-sha256':
      return hmacSha256Hex(input, params.secret ?? 'zaid-secret-key');

    case 'aes-encrypt':
      return aesGcmEncrypt(input, params.passphrase ?? 'strong-passphrase-2026');

    case 'aes-decrypt':
      return aesGcmDecrypt(input, params.passphrase ?? 'strong-passphrase-2026');

    case 'gzip-compress':
      return gzipCompressBase64(input);

    case 'gzip-decompress':
      return gzipDecompressBase64(input);

    case 'url-encode':
      return encodeURIComponent(input);

    case 'url-decode':
      return decodeURIComponent(input);

    case 'html-encode':
      return input
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

    case 'html-decode':
      return input
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&amp;/g, '&');

    case 'jwt-decode': {
      const parts = input.trim().split('.');
      if (parts.length < 2) {
        throw new Error('Invalid JWT format. Expected header.payload[.signature].');
      }
      const header = JSON.parse(decoder.decode(base64ToBytes(parts[0])));
      const payload = JSON.parse(decoder.decode(base64ToBytes(parts[1])));
      return JSON.stringify(
        {
          header,
          payload,
          signaturePresent: Boolean(parts[2]),
        },
        null,
        2,
      );
    }

    case 'json-beautify':
      return JSON.stringify(JSON.parse(input), null, 2);

    case 'json-minify':
      return JSON.stringify(JSON.parse(input));

    case 'defang-url':
      return input
        .replace(/https:\/\//gi, 'hxxps://')
        .replace(/http:\/\//gi, 'hxxp://')
        .replace(/\./g, '[.]');

    case 'fang-url':
      return input
        .replace(/hxxps:\/\//gi, 'https://')
        .replace(/hxxp:\/\//gi, 'http://')
        .replace(/\[\.\]/g, '.');

    case 'magic-detect': {
      const trimmed = input.trim();
      if (!trimmed) return 'Enter data to analyze.';
      const findings: string[] = [];

      if (/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]*$/.test(trimmed)) {
        try {
          const decodedJwt = await runCyberOperation('jwt-decode', trimmed);
          findings.push(`[JWT Detected]\n${decodedJwt}`);
        } catch {
          // Ignore invalid JWT
        }
      }

      if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
        try {
          JSON.parse(trimmed);
          findings.push('[JSON Detected]\nValid JSON document.');
        } catch {
          // Ignore
        }
      }

      if (/^[01\s]+$/.test(trimmed) && trimmed.replace(/\s+/g, '').length >= 8) {
        try {
          const text = await runCyberOperation('from-binary', trimmed);
          findings.push(`[Binary -> UTF-8]\n${text}`);
        } catch {
          // Ignore
        }
      }

      if (/^(?:0x|\\x|[0-9a-fA-F\s:])+$/.test(trimmed) && trimmed.replace(/[^0-9a-fA-F]/g, '').length >= 4) {
        try {
          const text = await runCyberOperation('from-hex', trimmed);
          if (/^[\x20-\x7E\r\n\t]+$/.test(text)) {
            findings.push(`[Hex -> UTF-8]\n${text}`);
          }
        } catch {
          // Ignore
        }
      }

      if (/^[A-Za-z0-9+/=_-]+$/.test(trimmed) && trimmed.length >= 8 && trimmed.length % 4 === 0) {
        try {
          const text = await runCyberOperation('from-base64', trimmed);
          if (/^[\x20-\x7E\r\n\t]+$/.test(text)) {
            findings.push(`[Base64 -> UTF-8]\n${text}`);
          }
        } catch {
          // Ignore
        }
      }

      if (/^[.\-\s/]+$/.test(trimmed) && trimmed.includes('.')) {
        const text = await runCyberOperation('from-morse', trimmed);
        findings.push(`[Morse Code]\n${text}`);
      }

      if (/%[0-9A-Fa-f]{2}/.test(trimmed)) {
        try {
          const text = decodeURIComponent(trimmed);
          findings.push(`[URL Encoded]\n${text}`);
        } catch {
          // Ignore
        }
      }

      const ent = calculateShannonEntropy(trimmed);
      findings.push(
        `[Entropy Summary]\nShannon Entropy: ${ent.entropy} bits/byte (${ent.bytes} bytes, ${ent.uniqueBytes} unique) — ${ent.verdict}`,
      );
      return findings.join('\n\n');
    }

    case 'entropy-analysis': {
      const stats = calculateShannonEntropy(input);
      return [
        `Total Bytes     : ${stats.bytes}`,
        `Unique Bytes    : ${stats.uniqueBytes} / 256`,
        `Shannon Entropy : ${stats.entropy} bits/byte (max 8.0000)`,
        `Assessment      : ${stats.verdict}`,
      ].join('\n');
    }

    case 'extract-urls': {
      const matches = input.match(/https?:\/\/[^\s"'<>)\]]+/gi) ?? [];
      const unique = Array.from(new Set(matches));
      return unique.length > 0 ? unique.join('\n') : 'No URLs found.';
    }

    case 'extract-ips': {
      const matches = input.match(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g) ?? [];
      const valid = matches.filter((ip) =>
        ip.split('.').every((oct) => {
          const n = Number(oct);
          return n >= 0 && n <= 255;
        }),
      );
      const unique = Array.from(new Set(valid));
      return unique.length > 0 ? unique.join('\n') : 'No valid IPv4 addresses found.';
    }

    case 'extract-emails': {
      const matches =
        input.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) ?? [];
      const unique = Array.from(new Set(matches));
      return unique.length > 0 ? unique.join('\n') : 'No email addresses found.';
    }

    case 'regex-match': {
      const pattern = params.pattern ?? '[A-Z]{3}-\\d{4}';
      const flags = (params.flags ?? 'g').replace(/[^gimsuy]/g, '');
      const rx = new RegExp(pattern, flags.includes('g') ? flags : `${flags}g`);
      const matches = Array.from(input.matchAll(rx)).map((m) => m[0]);
      return matches.length > 0
        ? `Matches (${matches.length}):\n${matches.join('\n')}`
        : 'No matches found.';
    }

    case 'strings-extract': {
      const minLen = Math.max(2, Number.parseInt(params.minLength ?? '4', 10) || 4);
      const rx = new RegExp(`[\\x20-\\x7E]{${minLen},}`, 'g');
      const found = input.match(rx) ?? [];
      return found.length > 0 ? found.join('\n') : `No printable strings >= ${minLen} chars found.`;
    }

    default:
      throw new Error(`Unknown operation: ${opId}`);
  }
}

export async function runCyberRecipe(
  input: string,
  steps: RecipeStep[],
): Promise<{ output: string; stepResults: { opId: string; output: string }[] }> {
  let current = input;
  const stepResults: { opId: string; output: string }[] = [];
  for (const step of steps) {
    current = await runCyberOperation(step.opId, current, step.params);
    stepResults.push({ opId: step.opId, output: current });
  }
  return { output: current, stepResults };
}
