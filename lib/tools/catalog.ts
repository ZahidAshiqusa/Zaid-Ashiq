export interface ToolDefinition {
  id: string;
  name: string;
  category:
    | 'Crypto'
    | 'Converter'
    | 'Web'
    | 'Images & SVG'
    | 'PDF Studio'
    | 'Audio & Video'
    | 'Development'
    | 'Network'
    | 'Math & Time'
    | 'Text & Data';
  description: string;
  suite: 'both' | 'x-tools';
  kind:
    | 'token-generator'
    | 'hash-text'
    | 'hmac-generator'
    | 'uuid-generator'
    | 'ulid-generator'
    | 'password-strength'
    | 'bip39-generator'
    | 'basic-auth'
    | 'base-converter'
    | 'roman-converter'
    | 'base64-string'
    | 'base64-file'
    | 'color-converter'
    | 'case-converter'
    | 'nato-alphabet'
    | 'text-binary'
    | 'json-yaml'
    | 'yaml-json'
    | 'json-csv'
    | 'xml-formatter'
    | 'xml-diff'
    | 'markdown-html'
    | 'url-encoder'
    | 'url-parser'
    | 'html-entities'
    | 'jwt-parser'
    | 'meta-tags'
    | 'totp-generator'
    | 'http-status'
    | 'keycode-info'
    | 'device-info'
    | 'qr-code'
    | 'wifi-qr'
    | 'svg-placeholder'
    | 'json-formatter'
    | 'sql-prettify'
    | 'regex-tester'
    | 'chmod-calculator'
    | 'crontab-explainer'
    | 'docker-compose'
    | 'git-memo'
    | 'ipv4-subnet'
    | 'ipv6-ula'
    | 'mac-generator'
    | 'random-port'
    | 'math-evaluator'
    | 'percentage-calc'
    | 'temperature-conv'
    | 'chronometer'
    | 'date-converter'
    | 'text-statistics'
    | 'text-diff'
    | 'lorem-ipsum'
    | 'slugify'
    | 'iban-validator'
    | 'phone-formatter'
    | 'pdf-merge'
    | 'pdf-split'
    | 'image-to-pdf'
    | 'pdf-inspector'
    | 'image-cropper'
    | 'id-photo'
    | 'audio-trimmer'
    | 'web-server';
}

export const ALL_TOOLS_CATALOG: ToolDefinition[] = [
  // CRYPTO
  {
    id: 'token-generator',
    name: 'Token & Key Generator',
    category: 'Crypto',
    description: 'Cryptographically random API tokens, secrets, and passwords using Web Crypto.',
    suite: 'both',
    kind: 'token-generator',
  },
  {
    id: 'hash-text',
    name: 'Hash Digest (SHA-1/256/512)',
    category: 'Crypto',
    description: 'Compute real SHA-1, SHA-256, SHA-384, and SHA-512 cryptographic digests.',
    suite: 'both',
    kind: 'hash-text',
  },
  {
    id: 'hmac-generator',
    name: 'HMAC Signature Generator',
    category: 'Crypto',
    description: 'Sign payloads with secret keys using Web Crypto HMAC-SHA256 or HMAC-SHA512.',
    suite: 'both',
    kind: 'hmac-generator',
  },
  {
    id: 'uuid-generator',
    name: 'UUID v4 Batch Generator',
    category: 'Crypto',
    description: 'Generate bulk RFC 4122 v4 UUIDs with one-click copy.',
    suite: 'both',
    kind: 'uuid-generator',
  },
  {
    id: 'ulid-generator',
    name: 'ULID Lexicographical Generator',
    category: 'Crypto',
    description: 'Generate sortable 26-character Crockford Base32 ULIDs.',
    suite: 'both',
    kind: 'ulid-generator',
  },
  {
    id: 'password-strength',
    name: 'Password Entropy Analyser',
    category: 'Crypto',
    description: 'Measure bit entropy, character pool size, and tactical hardening tips.',
    suite: 'both',
    kind: 'password-strength',
  },
  {
    id: 'bip39-generator',
    name: 'Passphrase Word Generator',
    category: 'Crypto',
    description: 'Generate high-entropy mnemonic passphrases with random word selection.',
    suite: 'both',
    kind: 'bip39-generator',
  },

  // CONVERTER
  {
    id: 'date-converter',
    name: 'Date-Time & Epoch Converter',
    category: 'Converter',
    description: 'Convert Unix timestamps (seconds/ms), ISO-8601, and UTC/PKT local strings.',
    suite: 'both',
    kind: 'date-converter',
  },
  {
    id: 'base-converter',
    name: 'Integer Base Converter',
    category: 'Converter',
    description: 'Convert arbitrary precision integers across Binary, Octal, Decimal, Hex & Base36.',
    suite: 'both',
    kind: 'base-converter',
  },
  {
    id: 'roman-converter',
    name: 'Roman Numeral Converter',
    category: 'Converter',
    description: 'Bidirectional Arabic integer <-> Roman numeral converter.',
    suite: 'both',
    kind: 'roman-converter',
  },
  {
    id: 'base64-string',
    name: 'Base64 String Encoder / Decoder',
    category: 'Converter',
    description: 'UTF-8 safe Base64 encoding and decoding for strings and payloads.',
    suite: 'both',
    kind: 'base64-string',
  },
  {
    id: 'base64-file',
    name: 'File to Base64 Data URI',
    category: 'Converter',
    description: 'Upload any local file and inspect its Base64 Data URL instantly.',
    suite: 'both',
    kind: 'base64-file',
  },
  {
    id: 'color-converter',
    name: 'Color Picker & HEX/RGB/HSL',
    category: 'Converter',
    description: 'Interactive color swatch converter between HEX, RGB, and HSL formats.',
    suite: 'both',
    kind: 'color-converter',
  },
  {
    id: 'case-converter',
    name: 'Text Case Converter',
    category: 'Converter',
    description: 'Transform identifiers into camelCase, PascalCase, snake_case, kebab-case & Title Case.',
    suite: 'both',
    kind: 'case-converter',
  },
  {
    id: 'nato-alphabet',
    name: 'NATO Phonetic Converter',
    category: 'Converter',
    description: 'Convert callsigns and codes into standard NATO radio phonetic words.',
    suite: 'both',
    kind: 'nato-alphabet',
  },
  {
    id: 'text-binary',
    name: 'Text <-> Binary Converter',
    category: 'Converter',
    description: 'Encode UTF-8 text into 8-bit binary streams and decode back cleanly.',
    suite: 'both',
    kind: 'text-binary',
  },
  {
    id: 'json-yaml',
    name: 'JSON to YAML Converter',
    category: 'Converter',
    description: 'Validate JSON objects and emit clean indented YAML.',
    suite: 'both',
    kind: 'json-yaml',
  },
  {
    id: 'yaml-json',
    name: 'YAML to JSON Converter',
    category: 'Converter',
    description: 'Parse YAML manifests and output formatted JSON.',
    suite: 'both',
    kind: 'yaml-json',
  },
  {
    id: 'json-csv',
    name: 'JSON Array to CSV',
    category: 'Converter',
    description: 'Flatten JSON arrays into RFC-4180 CSV spreadsheet rows.',
    suite: 'both',
    kind: 'json-csv',
  },
  {
    id: 'markdown-html',
    name: 'Markdown to HTML Compiler',
    category: 'Converter',
    description: 'Compile Markdown into clean HTML with live rendered preview.',
    suite: 'both',
    kind: 'markdown-html',
  },

  // WEB
  {
    id: 'web-server',
    name: 'Web Server',
    category: 'Web',
    description:
      'Private RustDesk Remote Access Web Server & Login Portal to view server keys, monitor hbbs/hbbr status, manage saved devices, and launch remote sessions.',
    suite: 'both',
    kind: 'web-server',
  },
  {
    id: 'url-encoder',
    name: 'URL Encoder / Decoder',
    category: 'Web',
    description: 'Encode or decode percent-escaped URI components.',
    suite: 'both',
    kind: 'url-encoder',
  },
  {
    id: 'url-parser',
    name: 'URL Inspector & Query Parser',
    category: 'Web',
    description: 'Dissect protocol, host, path, hash, and all searchParams.',
    suite: 'both',
    kind: 'url-parser',
  },
  {
    id: 'html-entities',
    name: 'HTML Entities Escape / Unescape',
    category: 'Web',
    description: 'Safely escape special HTML characters (&, <, >, ", \') or decode entities.',
    suite: 'both',
    kind: 'html-entities',
  },
  {
    id: 'jwt-parser',
    name: 'JWT Header & Claims Decoder',
    category: 'Web',
    description: 'Inspect JSON Web Token headers, expiration claims, and payload fields.',
    suite: 'both',
    kind: 'jwt-parser',
  },
  {
    id: 'basic-auth',
    name: 'HTTP Basic Auth Header',
    category: 'Web',
    description: 'Build Authorization: Basic base64(user:password) request headers.',
    suite: 'both',
    kind: 'basic-auth',
  },
  {
    id: 'meta-tags',
    name: 'OpenGraph & SEO Meta Generator',
    category: 'Web',
    description: 'Generate ready-to-paste HTML title, OpenGraph, and Twitter card tags.',
    suite: 'both',
    kind: 'meta-tags',
  },
  {
    id: 'totp-generator',
    name: '2FA TOTP Code Generator',
    category: 'Web',
    description: 'Compute RFC 6238 6-digit TOTP verification codes in real time.',
    suite: 'both',
    kind: 'totp-generator',
  },
  {
    id: 'http-status',
    name: 'HTTP Status Codes Directory',
    category: 'Web',
    description: 'Searchable reference of standard 1xx–5xx HTTP response codes.',
    suite: 'both',
    kind: 'http-status',
  },
  {
    id: 'keycode-info',
    name: 'Keyboard Event Keycode Lab',
    category: 'Web',
    description: 'Press any key to inspect event.key, event.code, location, and modifiers.',
    suite: 'both',
    kind: 'keycode-info',
  },
  {
    id: 'device-info',
    name: 'Browser & Device Telemetry',
    category: 'Web',
    description: 'Inspect viewport resolution, DPR, cores, language, and User-Agent.',
    suite: 'both',
    kind: 'device-info',
  },

  // IMAGES & SVG (plus X-Tools Cropper & ID Photo)
  {
    id: 'qr-code',
    name: 'QR Code Studio (PNG / SVG)',
    category: 'Images & SVG',
    description: 'Generate crisp custom colored QR codes and download PNGs instantly.',
    suite: 'both',
    kind: 'qr-code',
  },
  {
    id: 'wifi-qr',
    name: 'Wi-Fi Access QR Generator',
    category: 'Images & SVG',
    description: 'Generate scannable WIFI:T:WPA;S:... QR badges for quick guest join.',
    suite: 'both',
    kind: 'wifi-qr',
  },
  {
    id: 'svg-placeholder',
    name: 'SVG Placeholder Generator',
    category: 'Images & SVG',
    description: 'Create custom dimension & theme SVG mockups with instant download.',
    suite: 'both',
    kind: 'svg-placeholder',
  },
  {
    id: 'image-cropper',
    name: 'Canvas Image Cropper & Rotator',
    category: 'Images & SVG',
    description: 'Upload PNG/JPG images, crop/rotate/scale in Canvas 2D, and download.',
    suite: 'x-tools',
    kind: 'image-cropper',
  },
  {
    id: 'id-photo',
    name: 'Passport & ID Photo Studio',
    category: 'Images & SVG',
    description: 'Frame standard 35x45mm or 2x2in ID photos with custom background colors.',
    suite: 'x-tools',
    kind: 'id-photo',
  },

  // X-TOOLS PDF STUDIO
  {
    id: 'pdf-merge',
    name: 'PDF Merge Studio',
    category: 'PDF Studio',
    description: 'Combine multiple PDF documents cleanly inside your browser via pdf-lib.',
    suite: 'x-tools',
    kind: 'pdf-merge',
  },
  {
    id: 'pdf-split',
    name: 'PDF Split & Range Extractor',
    category: 'PDF Studio',
    description: 'Extract specific page ranges (e.g. 1-3) into a brand new PDF download.',
    suite: 'x-tools',
    kind: 'pdf-split',
  },
  {
    id: 'image-to-pdf',
    name: 'Image to PDF Converter',
    category: 'PDF Studio',
    description: 'Convert PNG/JPG images into a multi-page printable PDF document.',
    suite: 'x-tools',
    kind: 'image-to-pdf',
  },
  {
    id: 'pdf-inspector',
    name: 'PDF Common & Page Inspector',
    category: 'PDF Studio',
    description: 'Inspect page count, page dimensions, metadata, and title/author headers.',
    suite: 'x-tools',
    kind: 'pdf-inspector',
  },

  // X-TOOLS AUDIO & VIDEO
  {
    id: 'audio-trimmer',
    name: 'Audio Trimmer & WAV Exporter',
    category: 'Audio & Video',
    description: 'Decode MP3/WAV audio in Web Audio API, trim start/end time, and export WAV.',
    suite: 'x-tools',
    kind: 'audio-trimmer',
  },

  // DEVELOPMENT
  {
    id: 'json-formatter',
    name: 'JSON Prettifier & Minifier',
    category: 'Development',
    description: 'Validate, pretty-print, sort keys, or compact JSON payloads.',
    suite: 'both',
    kind: 'json-formatter',
  },
  {
    id: 'xml-formatter',
    name: 'XML Pretty Formatter',
    category: 'Development',
    description: 'Indent and validate nested XML markup cleanly.',
    suite: 'both',
    kind: 'xml-formatter',
  },
  {
    id: 'xml-diff',
    name: 'XML Semantic Line Diff',
    category: 'Development',
    description: 'Prettify two XML documents and compare structural line differences.',
    suite: 'x-tools',
    kind: 'xml-diff',
  },
  {
    id: 'sql-prettify',
    name: 'SQL Query Prettifier',
    category: 'Development',
    description: 'Format SQL SELECT/JOIN/WHERE clauses for instant readability.',
    suite: 'both',
    kind: 'sql-prettify',
  },
  {
    id: 'regex-tester',
    name: 'Live Regex Pattern Tester',
    category: 'Development',
    description: 'Test regular expressions with flags and inspect captured match groups.',
    suite: 'both',
    kind: 'regex-tester',
  },
  {
    id: 'chmod-calculator',
    name: 'Unix Chmod Calculator',
    category: 'Development',
    description: 'Interactive owner/group/public permission toggles yielding octal (755) & rwx.',
    suite: 'both',
    kind: 'chmod-calculator',
  },
  {
    id: 'crontab-explainer',
    name: 'Crontab Schedule Explainer',
    category: 'Development',
    description: 'Parse 5-field cron expressions into plain English schedules.',
    suite: 'both',
    kind: 'crontab-explainer',
  },
  {
    id: 'docker-compose',
    name: 'Docker Run -> Compose Converter',
    category: 'Development',
    description: 'Convert docker run CLI flags (-p, -e, -v, --name) into compose.yml YAML.',
    suite: 'both',
    kind: 'docker-compose',
  },
  {
    id: 'git-memo',
    name: 'Git Tactical Cheat Sheet',
    category: 'Development',
    description: 'Essential Git branching, rebase, stash, reset, and tag commands.',
    suite: 'both',
    kind: 'git-memo',
  },

  // NETWORK
  {
    id: 'ipv4-subnet',
    name: 'IPv4 CIDR Subnet Calculator',
    category: 'Network',
    description: 'Compute network, broadcast, subnet mask, binary mask, and usable host range.',
    suite: 'both',
    kind: 'ipv4-subnet',
  },
  {
    id: 'ipv6-ula',
    name: 'IPv6 ULA Prefix Generator',
    category: 'Network',
    description: 'Generate RFC 4193 fd00::/48 private IPv6 subnet ranges.',
    suite: 'both',
    kind: 'ipv6-ula',
  },
  {
    id: 'mac-generator',
    name: 'MAC Address Batch Generator',
    category: 'Network',
    description: 'Generate unicast locally-administered MAC addresses with custom prefixes.',
    suite: 'both',
    kind: 'mac-generator',
  },
  {
    id: 'random-port',
    name: 'Ephemeral Port Generator',
    category: 'Network',
    description: 'Roll collision-safe non-privileged TCP/UDP ports (1024–65535).',
    suite: 'both',
    kind: 'random-port',
  },

  // MATH & TIME
  {
    id: 'math-evaluator',
    name: 'Safe Math Expression Evaluator',
    category: 'Math & Time',
    description: 'Evaluate arithmetic, powers (^), parentheses, sqrt, sin, cos, and log.',
    suite: 'both',
    kind: 'math-evaluator',
  },
  {
    id: 'percentage-calc',
    name: 'Percentage & Margin Calculator',
    category: 'Math & Time',
    description: 'Compute X% of Y, percent share, and percent increase/decrease.',
    suite: 'both',
    kind: 'percentage-calc',
  },
  {
    id: 'temperature-conv',
    name: 'Temperature Scale Converter',
    category: 'Math & Time',
    description: 'Synchronize Celsius, Fahrenheit, Kelvin, and Rankine instantly.',
    suite: 'both',
    kind: 'temperature-conv',
  },
  {
    id: 'chronometer',
    name: 'Tactical Stopwatch & Laps',
    category: 'Math & Time',
    description: 'High-precision millisecond chronometer with split lap logging.',
    suite: 'both',
    kind: 'chronometer',
  },

  // TEXT & DATA
  {
    id: 'text-statistics',
    name: 'Text Metrics & Word Counter',
    category: 'Text & Data',
    description: 'Analyze characters, words, sentences, lines, byte size, and reading time.',
    suite: 'both',
    kind: 'text-statistics',
  },
  {
    id: 'text-diff',
    name: 'Text Line Diff Inspector',
    category: 'Text & Data',
    description: 'Compare two text blocks line-by-line with added/removed highlighting.',
    suite: 'both',
    kind: 'text-diff',
  },
  {
    id: 'lorem-ipsum',
    name: 'Lorem Ipsum Generator',
    category: 'Text & Data',
    description: 'Generate clean placeholder paragraphs for UI layouts.',
    suite: 'both',
    kind: 'lorem-ipsum',
  },
  {
    id: 'slugify',
    name: 'URL Slugifier',
    category: 'Text & Data',
    description: 'Convert headlines and product titles into SEO-safe kebab-case URLs.',
    suite: 'both',
    kind: 'slugify',
  },
  {
    id: 'iban-validator',
    name: 'IBAN Validator & Parser',
    category: 'Text & Data',
    description: 'Validate international & Pakistani IBAN bank numbers using ISO-7064 Mod-97.',
    suite: 'both',
    kind: 'iban-validator',
  },
  {
    id: 'phone-formatter',
    name: 'Pakistani & Global Phone Parser',
    category: 'Text & Data',
    description: 'Normalize 03XX local numbers to +923XX E.164 format and WhatsApp links.',
    suite: 'both',
    kind: 'phone-formatter',
  },
];

export const TOOL_SLUG_ALIASES: Record<string, string> = {
  pdfgenrator: 'image-to-pdf',
  pdfgenerator: 'image-to-pdf',
  'pdf-generator': 'image-to-pdf',
  'pdf-genrator': 'image-to-pdf',
  pdfmerge: 'pdf-merge',
  pdfsplit: 'pdf-split',
  pdfinspector: 'pdf-inspector',
  img2pdf: 'image-to-pdf',
  imagetopdf: 'image-to-pdf',
  qrcode: 'qr-code',
  wifiqr: 'wifi-qr',
  jwt: 'jwt-parser',
  hash: 'hash-text',
  uuid: 'uuid-generator',
  ulid: 'ulid-generator',
  base64: 'base64-string',
  json: 'json-formatter',
  regex: 'regex-tester',
  cron: 'crontab-explainer',
  chmod: 'chmod-calculator',
  subnet: 'ipv4-subnet',
  diff: 'text-diff',
  audiotrimmer: 'audio-trimmer',
  imagecropper: 'image-cropper',
  idphoto: 'id-photo',
  webserver: 'web-server',
  'web-server': 'web-server',
  rustdesk: 'web-server',
  'rust-desk': 'web-server',
  'rustdesk-server': 'web-server',
};

export function getToolsForSuite(suite: 'it-tools' | 'x-tools'): ToolDefinition[] {
  if (suite === 'x-tools') {
    return ALL_TOOLS_CATALOG;
  }
  return ALL_TOOLS_CATALOG.filter((t) => t.suite === 'both');
}

export function resolveToolBySlug(
  suite: 'it-tools' | 'x-tools',
  rawSlug: string,
): ToolDefinition | null {
  const tools = getToolsForSuite(suite);
  const normalized = rawSlug.trim().toLowerCase();
  if (!normalized) return null;

  const compact = normalized.replace(/[^a-z0-9]/g, '');
  const mappedId = TOOL_SLUG_ALIASES[normalized] ?? TOOL_SLUG_ALIASES[compact];
  if (mappedId) {
    const aliased = tools.find((t) => t.id === mappedId);
    if (aliased) return aliased;
  }

  return (
    tools.find((t) => t.id.toLowerCase() === normalized) ??
    tools.find((t) => t.id.replace(/-/g, '').toLowerCase() === compact) ??
    null
  );
}

