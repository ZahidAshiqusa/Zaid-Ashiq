import * as yaml from 'js-yaml';
import { marked } from 'marked';
import { normalizePakistaniPhone } from '../contactValidation';

/* ========================================================================== */
/* SAFE MATH EVALUATOR (Recursive Descent — Zero eval())                      */
/* ========================================================================== */
export function evaluateMathExpression(expr: string): number {
  const cleaned = expr.replace(/\s+/g, '');
  if (!cleaned) throw new Error('Expression is empty');

  let pos = 0;

  const peek = () => cleaned[pos] || '';
  const consume = () => cleaned[pos++];

  function parseNumber(): number {
    const start = pos;
    if (peek() === '+' || peek() === '-') consume();
    let seenDot = false;
    while (/[\d.]/.test(peek())) {
      if (peek() === '.') {
        if (seenDot) throw new Error('Invalid decimal number');
        seenDot = true;
      }
      consume();
    }
    if (pos === start) throw new Error(`Unexpected token at position ${pos}`);
    const val = Number(cleaned.slice(start, pos));
    if (!Number.isFinite(val)) throw new Error('Invalid numeric literal');
    return val;
  }

  function parseFactor(): number {
    if (peek() === '(') {
      consume();
      const val = parseExpr();
      if (consume() !== ')') throw new Error('Missing closing parenthesis');
      return val;
    }
    if (peek() === '-') {
      consume();
      return -parseFactor();
    }
    if (peek() === '+') {
      consume();
      return parseFactor();
    }
    // Check known functions: sqrt, abs, sin, cos, log, pi, e
    const fnMatch = cleaned.slice(pos).match(/^(sqrt|abs|sin|cos|tan|log|round|floor|ceil|pi|e)/i);
    if (fnMatch) {
      const token = fnMatch[1].toLowerCase();
      pos += token.length;
      if (token === 'pi') return Math.PI;
      if (token === 'e') return Math.E;
      if (peek() !== '(') throw new Error(`Expected '(' after ${token}`);
      consume();
      const arg = parseExpr();
      if (consume() !== ')') throw new Error(`Missing ')' after ${token}`);
      switch (token) {
        case 'sqrt':
          return Math.sqrt(arg);
        case 'abs':
          return Math.abs(arg);
        case 'sin':
          return Math.sin(arg);
        case 'cos':
          return Math.cos(arg);
        case 'tan':
          return Math.tan(arg);
        case 'log':
          return Math.log10(arg);
        case 'round':
          return Math.round(arg);
        case 'floor':
          return Math.floor(arg);
        case 'ceil':
          return Math.ceil(arg);
      }
    }
    return parseNumber();
  }

  function parsePower(): number {
    let left = parseFactor();
    while (peek() === '^') {
      consume();
      left = Math.pow(left, parsePower());
    }
    return left;
  }

  function parseTerm(): number {
    let left = parsePower();
    while (peek() === '*' || peek() === '/' || peek() === '%') {
      const op = consume();
      const right = parsePower();
      if (op === '*') left *= right;
      else if (op === '/') {
        if (right === 0) throw new Error('Division by zero');
        left /= right;
      } else {
        left %= right;
      }
    }
    return left;
  }

  function parseExpr(): number {
    let left = parseTerm();
    while (peek() === '+' || peek() === '-') {
      const op = consume();
      const right = parseTerm();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }

  const result = parseExpr();
  if (pos < cleaned.length) {
    throw new Error(`Unexpected trailing character '${peek()}'`);
  }
  return result;
}

/* ========================================================================== */
/* CRYPTO, TOKENS, IDENTIFIERS & PASSWORD ANALYTICS                           */
/* ========================================================================== */
export function generateRandomToken(opts: {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
}): string {
  let pool = '';
  if (opts.uppercase) pool += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if (opts.lowercase) pool += 'abcdefghijklmnopqrstuvwxyz';
  if (opts.numbers) pool += '0123456789';
  if (opts.symbols) pool += '!@#$%^&*()-_=+[]{}';
  if (!pool) pool = 'abcdefghijklmnopqrstuvwxyz0123456789';

  const len = Math.max(4, Math.min(256, opts.length));
  const bytes = new Uint32Array(len);
  globalThis.crypto.getRandomValues(bytes);
  let out = '';
  for (let i = 0; i < len; i++) {
    out += pool[bytes[i] % pool.length];
  }
  return out;
}

export function generateUlid(count = 5): string[] {
  const ENCODING = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  const results: string[] = [];
  const safeCount = Math.max(1, Math.min(25, count));

  for (let c = 0; c < safeCount; c++) {
    let timeNow = Date.now();
    let timeStr = '';
    for (let i = 0; i < 10; i++) {
      timeStr = ENCODING[timeNow % 32] + timeStr;
      timeNow = Math.floor(timeNow / 32);
    }
    const rand = new Uint8Array(16);
    globalThis.crypto.getRandomValues(rand);
    let randStr = '';
    for (let i = 0; i < 16; i++) {
      randStr += ENCODING[rand[i] % 32];
    }
    results.push(timeStr + randStr);
  }
  return results;
}

export function generateUuidBatch(count = 5): string[] {
  const safeCount = Math.max(1, Math.min(25, count));
  return Array.from({ length: safeCount }, () => globalThis.crypto.randomUUID());
}

export function analyzePasswordStrength(password: string): {
  score: number;
  label: string;
  entropyBits: number;
  charsetSize: number;
  tips: string[];
} {
  let charsetSize = 0;
  if (/[a-z]/.test(password)) charsetSize += 26;
  if (/[A-Z]/.test(password)) charsetSize += 26;
  if (/[0-9]/.test(password)) charsetSize += 10;
  if (/[^a-zA-Z0-9]/.test(password)) charsetSize += 32;

  const entropyBits =
    password.length > 0 && charsetSize > 0
      ? Math.round(password.length * Math.log2(charsetSize) * 10) / 10
      : 0;

  let score = 0;
  if (entropyBits >= 28) score = 1;
  if (entropyBits >= 45) score = 2;
  if (entropyBits >= 65) score = 3;
  if (entropyBits >= 85) score = 4;

  const labels = ['Very Weak', 'Weak', 'Moderate', 'Strong', 'Tactical Vault'];
  const tips: string[] = [];
  if (password.length < 12) tips.push('Increase length to at least 12 characters.');
  if (!/[A-Z]/.test(password)) tips.push('Add uppercase letters.');
  if (!/[0-9]/.test(password)) tips.push('Add numeric digits.');
  if (!/[^a-zA-Z0-9]/.test(password)) tips.push('Add special punctuation symbols.');

  return {
    score,
    label: labels[score],
    entropyBits,
    charsetSize,
    tips,
  };
}

const BIP39_MINI_WORDS = [
  'alpha', 'anchor', 'atlas', 'aurora', 'badge', 'beacon', 'binary', 'blade',
  'cipher', 'cobalt', 'comet', 'core', 'crimson', 'cyber', 'delta', 'drift',
  'echo', 'ember', 'enigma', 'falcon', 'fiber', 'flare', 'forge', 'fusion',
  'gamma', 'grid', 'harbor', 'helix', 'horizon', 'hyper', 'ignite', 'ion',
  'kernel', 'kinetic', 'laser', 'logic', 'lunar', 'matrix', 'meteor', 'nebula',
  'nexus', 'nova', 'omega', 'orbit', 'oxygen', 'photon', 'pilot', 'pixel',
  'plasma', 'prism', 'pulse', 'quantum', 'quartz', 'radar', 'relay', 'rocket',
  'sector', 'sensor', 'shadow', 'shield', 'signal', 'solar', 'sonic', 'spark',
  'specter', 'sphere', 'stellar', 'strike', 'synth', 'tactical', 'titan', 'trace',
  'turbo', 'ultra', 'uplink', 'vapor', 'vector', 'vertex', 'vortex', 'zenith',
];

export function generatePassphraseWords(wordCount = 12): string {
  const count = Math.max(4, Math.min(24, wordCount));
  const indices = new Uint32Array(count);
  globalThis.crypto.getRandomValues(indices);
  return Array.from(
    indices,
    (v) => BIP39_MINI_WORDS[v % BIP39_MINI_WORDS.length],
  ).join(' ');
}

export async function shaDigestHex(
  text: string,
  algo: 'SHA-1' | 'SHA-256' | 'SHA-384' | 'SHA-512',
): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const digest = await globalThis.crypto.subtle.digest(algo, bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function hmacShaHex(
  message: string,
  secret: string,
  algo: 'SHA-256' | 'SHA-512' = 'SHA-256',
): Promise<string> {
  const enc = new TextEncoder();
  const key = await globalThis.crypto.subtle.importKey(
    'raw',
    enc.encode(secret || 'secret'),
    { name: 'HMAC', hash: algo },
    false,
    ['sign'],
  );
  const sig = await globalThis.crypto.subtle.sign('HMAC', key, enc.encode(message));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/* ========================================================================== */
/* CONVERTERS & ENCODERS                                                      */
/* ========================================================================== */
export function convertIntegerBase(
  raw: string,
  fromBase: number,
  toBase: number,
): string {
  const cleaned = raw.trim().toUpperCase();
  if (!cleaned) return '';
  const digits = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let value = BigInt(0);
  const bigFrom = BigInt(fromBase);
  const bigTo = BigInt(toBase);

  for (const ch of cleaned) {
    const idx = digits.indexOf(ch);
    if (idx === -1 || idx >= fromBase) {
      throw new Error(`Invalid digit '${ch}' for base ${fromBase}`);
    }
    value = value * bigFrom + BigInt(idx);
  }
  if (value === BigInt(0)) return '0';

  let out = '';
  while (value > BigInt(0)) {
    out = digits[Number(value % bigTo)] + out;
    value /= bigTo;
  }
  return out;
}

export function toRomanNumeral(num: number): string {
  const n = Math.floor(num);
  if (n < 1 || n > 3999) throw new Error('Enter an integer from 1 to 3999');
  const map: [number, string][] = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'],
    [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
    [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ];
  let rem = n;
  let res = '';
  for (const [val, sym] of map) {
    while (rem >= val) {
      res += sym;
      rem -= val;
    }
  }
  return res;
}

export function fromRomanNumeral(roman: string): number {
  const upper = roman.trim().toUpperCase();
  if (!/^M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/.test(upper) || !upper) {
    throw new Error('Invalid Roman numeral');
  }
  const vals: Record<string, number> = {
    I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000,
  };
  let total = 0;
  for (let i = 0; i < upper.length; i++) {
    const curr = vals[upper[i]];
    const next = vals[upper[i + 1]] ?? 0;
    total += curr < next ? -curr : curr;
  }
  return total;
}

export function convertCases(input: string): Record<string, string> {
  const words = input
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_\-./]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) {
    return {
      lower: '',
      upper: '',
      camelCase: '',
      PascalCase: '',
      snake_case: '',
      'kebab-case': '',
      CONSTANT_CASE: '',
      'Title Case': '',
    };
  }

  const lowerWords = words.map((w) => w.toLowerCase());
  const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);

  return {
    lower: lowerWords.join(' '),
    upper: lowerWords.join(' ').toUpperCase(),
    camelCase: lowerWords[0] + lowerWords.slice(1).map(cap).join(''),
    PascalCase: lowerWords.map(cap).join(''),
    snake_case: lowerWords.join('_'),
    'kebab-case': lowerWords.join('-'),
    CONSTANT_CASE: lowerWords.join('_').toUpperCase(),
    'Title Case': lowerWords.map(cap).join(' '),
  };
}

export function convertColorFormats(hexInput: string): {
  hex: string;
  rgb: string;
  hsl: string;
} {
  let clean = hexInput.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    clean = clean
      .split('')
      .map((c) => c + c)
      .join('');
  }
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) {
    throw new Error('Provide a valid 6-digit hex color (e.g. #22d3ee)');
  }
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);

  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
    }
    h /= 6;
  }

  return {
    hex: `#${clean.toUpperCase()}`,
    rgb: `rgb(${r}, ${g}, ${b})`,
    hsl: `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`,
  };
}

const NATO_MAP: Record<string, string> = {
  A: 'Alfa', B: 'Bravo', C: 'Charlie', D: 'Delta', E: 'Echo', F: 'Foxtrot',
  G: 'Golf', H: 'Hotel', I: 'India', J: 'Juliett', K: 'Kilo', L: 'Lima',
  M: 'Mike', N: 'November', O: 'Oscar', P: 'Papa', Q: 'Quebec', R: 'Romeo',
  S: 'Sierra', T: 'Tango', U: 'Uniform', V: 'Victor', W: 'Whiskey',
  X: 'X-ray', Y: 'Yankee', Z: 'Zulu',
  0: 'Zero', 1: 'One', 2: 'Two', 3: 'Three', 4: 'Four',
  5: 'Five', 6: 'Six', 7: 'Seven', 8: 'Eight', 9: 'Nine',
};

export function toNatoAlphabet(text: string): string {
  return text
    .toUpperCase()
    .split('')
    .map((ch) => NATO_MAP[ch] ?? (ch === ' ' ? '/' : ch))
    .join(' ');
}

export function jsonToYaml(jsonStr: string): string {
  const parsed = JSON.parse(jsonStr);
  return yaml.dump(parsed, { indent: 2 });
}

export function yamlToJson(yamlStr: string): string {
  const parsed = yaml.load(yamlStr);
  return JSON.stringify(parsed, null, 2);
}

export function jsonToCsv(jsonStr: string): string {
  const parsed = JSON.parse(jsonStr);
  const rows = Array.isArray(parsed) ? parsed : [parsed];
  if (rows.length === 0) return '';
  const headers = Array.from(
    new Set(rows.flatMap((r) => (r && typeof r === 'object' ? Object.keys(r) : []))),
  );
  const esc = (v: unknown) => {
    const s = v === null || v === undefined ? '' : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [
    headers.map(esc).join(','),
    ...rows.map((r) => headers.map((h) => esc((r as Record<string, unknown>)[h])).join(',')),
  ];
  return lines.join('\n');
}

export function markdownToHtml(md: string): string {
  return marked.parse(md, { async: false }) as string;
}

/* ========================================================================== */
/* NETWORK, SUBNET, IBAN, PHONE & DIFF                                        */
/* ========================================================================== */
export function calculateIpv4Subnet(cidrInput: string): {
  network: string;
  broadcast: string;
  subnetMask: string;
  firstHost: string;
  lastHost: string;
  totalHosts: number;
  usableHosts: number;
  binaryMask: string;
} {
  const match = cidrInput.trim().match(/^(\d{1,3}(?:\.\d{1,3}){3})\/(\d{1,2})$/);
  if (!match) throw new Error('Enter valid CIDR notation (e.g. 192.168.1.45/24)');

  const octets = match[1].split('.').map(Number);
  const prefix = Number(match[2]);
  if (octets.some((o) => o < 0 || o > 255) || prefix < 0 || prefix > 32) {
    throw new Error('IPv4 octets must be 0–255 and CIDR prefix 0–32');
  }

  const ipInt =
    ((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>> 0;
  const maskInt = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const netInt = (ipInt & maskInt) >>> 0;
  const bcastInt = (netInt | (~maskInt >>> 0)) >>> 0;

  const toIp = (n: number) =>
    [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');

  const totalHosts = Math.pow(2, 32 - prefix);
  const usableHosts = prefix >= 31 ? totalHosts : Math.max(0, totalHosts - 2);
  const firstHost = prefix >= 31 ? toIp(netInt) : toIp((netInt + 1) >>> 0);
  const lastHost = prefix >= 31 ? toIp(bcastInt) : toIp((bcastInt - 1) >>> 0);

  const binaryMask = [24, 16, 8, 0]
    .map((shift) => ((maskInt >>> shift) & 255).toString(2).padStart(8, '0'))
    .join('.');

  return {
    network: toIp(netInt),
    broadcast: toIp(bcastInt),
    subnetMask: toIp(maskInt),
    firstHost,
    lastHost,
    totalHosts,
    usableHosts,
    binaryMask,
  };
}

export function validateIban(rawIban: string): {
  valid: boolean;
  countryCode: string;
  bban: string;
  formatted: string;
} {
  const compact = rawIban.replace(/\s+/g, '').toUpperCase();
  const formatted = compact.replace(/(.{4})/g, '$1 ').trim();
  const countryCode = compact.slice(0, 2);
  const bban = compact.slice(4);

  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(compact)) {
    return { valid: false, countryCode, bban, formatted };
  }

  const rearranged = compact.slice(4) + compact.slice(0, 4);
  let numericStr = '';
  for (const ch of rearranged) {
    const code = ch.charCodeAt(0);
    numericStr += code >= 65 && code <= 90 ? String(code - 55) : ch;
  }

  let mod = 0;
  for (const ch of numericStr) {
    mod = (mod * 10 + Number(ch)) % 97;
  }

  return { valid: mod === 1, countryCode, bban, formatted };
}

export function formatPhoneDetails(rawPhone: string): {
  normalizedPk: string;
  e164: string;
  localFormat: string;
  isPakistaniMobile: boolean;
} {
  const digits = rawPhone.replace(/\D/g, '');
  const normalizedPk = normalizePakistaniPhone(rawPhone);
  const isPakistaniMobile =
    normalizedPk.startsWith('923') &&
    (normalizedPk.length === 11 || normalizedPk.length === 12);

  const localFormat = normalizedPk.startsWith('92')
    ? `0${normalizedPk.slice(2)}`
    : digits;

  return {
    normalizedPk,
    e164: normalizedPk ? `+${normalizedPk}` : '',
    localFormat,
    isPakistaniMobile,
  };
}

export function computeLineDiff(
  leftText: string,
  rightText: string,
): { type: 'same' | 'removed' | 'added'; line: string }[] {
  const a = leftText.split('\n');
  const b = rightText.split('\n');
  const max = Math.max(a.length, b.length);
  const diff: { type: 'same' | 'removed' | 'added'; line: string }[] = [];

  for (let i = 0; i < max; i++) {
    const la = a[i];
    const lb = b[i];
    if (la === lb && la !== undefined) {
      diff.push({ type: 'same', line: la });
    } else {
      if (la !== undefined) diff.push({ type: 'removed', line: la });
      if (lb !== undefined) diff.push({ type: 'added', line: lb });
    }
  }
  return diff;
}

export function prettifyXml(xmlStr: string): string {
  const trimmed = xmlStr.replace(/>\s+</g, '><').trim();
  if (!trimmed) return '';
  const tokens = trimmed.replace(/(>)(<)(\/*)/g, '$1\n$2$3').split('\n');
  let indent = 0;
  return tokens
    .map((line) => {
      if (/^<\/\w/.test(line)) indent = Math.max(0, indent - 1);
      const pad = '  '.repeat(indent);
      if (/^<\w[^>]*[^/]>.*$/.test(line) && !/<\/[^>]+>$/.test(line)) {
        indent++;
      }
      return `${pad}${line}`;
    })
    .join('\n');
}

export function decodeJwtToken(jwt: string): {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  signaturePresent: boolean;
} {
  const parts = jwt.trim().split('.');
  if (parts.length < 2) throw new Error('Invalid JWT format (expected 3 segments)');

  const decodePart = (b64u: string) => {
    const b64 = b64u.replace(/-/g, '+').replace(/_/g, '/');
    const padded = b64 + '==='.slice((b64.length + 3) % 4);
    const json = decodeURIComponent(
      Array.from(atob(padded), (c) => `%${c.charCodeAt(0).toString(16).padStart(2, '0')}`).join(''),
    );
    return JSON.parse(json) as Record<string, unknown>;
  };

  return {
    header: decodePart(parts[0]),
    payload: decodePart(parts[1]),
    signaturePresent: Boolean(parts[2] && parts[2].length > 0),
  };
}

export function formatSqlQuery(sql: string): string {
  const keywords = [
    'SELECT', 'FROM', 'WHERE', 'INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN',
    'GROUP BY', 'ORDER BY', 'HAVING', 'LIMIT', 'INSERT INTO', 'VALUES',
    'UPDATE', 'SET', 'DELETE FROM',
  ];
  let out = sql.replace(/\s+/g, ' ').trim();
  for (const kw of keywords) {
    const re = new RegExp(`\\b${kw}\\b`, 'gi');
    out = out.replace(re, `\n${kw}`);
  }
  return out.trim();
}
