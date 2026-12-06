import { ALL_TOOLS_CATALOG, type ToolDefinition } from '@/lib/tools/catalog';
import { CYBER_OPERATIONS, type CyberOperation } from '@/lib/cybertools/engine';

export type UnifiedCategoryId =
  | 'downloader'
  | 'converter'
  | 'pdf-media'
  | 'cyber-security'
  | 'crypto'
  | 'developer'
  | 'educational'
  | 'apps';

export type ToolTypeLabel =
  | 'Downloader'
  | 'Converter'
  | 'PDF & Media'
  | 'Cyber'
  | 'Crypto'
  | 'Developer'
  | 'Educational'
  | 'Commerce';

export interface UnifiedCategoryMeta {
  id: UnifiedCategoryId;
  label: string;
  shortLabel: string;
  toolType: ToolTypeLabel;
  description: string;
  suiteHref?: string;
  suiteLabel?: string;
}

export interface UnifiedToolItem {
  id: string;
  name: string;
  description: string;
  href: string;
  categoryId: UnifiedCategoryId;
  categoryLabel: string;
  toolType: ToolTypeLabel;
  keywords: string[];
  featured?: boolean;
}

export interface UnifiedCategoryGroup {
  category: UnifiedCategoryMeta;
  tools: UnifiedToolItem[];
}

export const UNIFIED_CATEGORIES: UnifiedCategoryMeta[] = [
  {
    id: 'downloader',
    label: 'Downloader',
    shortLabel: 'Downloader',
    toolType: 'Downloader',
    description:
      'Inspect media links across YouTube, Vimeo, TikTok, Instagram, and SoundCloud to download Video or Audio in your chosen quality.',
    suiteHref: '/downloader',
    suiteLabel: 'Open Downloader',
  },
  {
    id: 'pdf-media',
    label: 'PDF & Media',
    shortLabel: 'PDF & Media',
    toolType: 'PDF & Media',
    description:
      'Browser-private PDF generator, merge, split, inspector, image cropper, passport ID photo studio, QR codes, and audio trimmer.',
    suiteHref: '/xtools',
    suiteLabel: 'All PDF & Media',
  },
  {
    id: 'cyber-security',
    label: 'Cyber Tools',
    shortLabel: 'Cyber',
    toolType: 'Cyber',
    description:
      'Modern encoding, classical ciphers, XOR analysis, Gzip compression, forensics extraction, and multi-step recipe chaining.',
    suiteHref: '/cybertools',
    suiteLabel: 'All Cyber Tools',
  },
  {
    id: 'educational',
    label: 'Educational & Utility',
    shortLabel: 'Educational',
    toolType: 'Educational',
    description:
      'Math evaluator, percentage & temperature scales, CIDR subnetting, Git & HTTP references, text metrics, diffs, IBAN, and phone parsing.',
    suiteHref: '/iTTools',
    suiteLabel: 'All Educational Tools',
  },
  {
    id: 'converter',
    label: 'Converter',
    shortLabel: 'Converter',
    toolType: 'Converter',
    description:
      'Instant bidirectional converters for Base64, colors, dates, number bases, JSON/YAML/CSV, Markdown, binary, and text cases.',
    suiteHref: '/iTTools',
    suiteLabel: 'All Converters',
  },
  {
    id: 'crypto',
    label: 'Crypto & Hashing',
    shortLabel: 'Crypto',
    toolType: 'Crypto',
    description:
      'Web Crypto hashing (SHA-1/256/384/512), HMAC signing, AES-256-GCM encryption, UUID/ULID generation, and password entropy analysis.',
    suiteHref: '/cybertools',
    suiteLabel: 'All Crypto Tools',
  },
  {
    id: 'developer',
    label: 'Developer & Web',
    shortLabel: 'Developer',
    toolType: 'Developer',
    description:
      'Formatters, regex testers, JWT inspectors, URL/HTML encoders, SQL prettifiers, crontab explainers, Docker Compose, and TOTP 2FA.',
    suiteHref: '/iTTools',
    suiteLabel: 'All Developer Tools',
  },
  {
    id: 'apps',
    label: 'Commerce & POS',
    shortLabel: 'Commerce',
    toolType: 'Commerce',
    description:
      'Full-stack production applications built by Zahid Hussain for Pakistani retail commerce and restaurant point-of-sale operations.',
  },
];

export const QUICK_SEARCH_SUGGESTIONS = [
  'Downloader',
  'PDF & Media',
  'Web Server',
  'Cyber',
  'Educational',
  'Converter',
] as const;

const CATEGORY_MAP = new Map<UnifiedCategoryId, UnifiedCategoryMeta>(
  UNIFIED_CATEGORIES.map((c) => [c.id, c]),
);

const EDUCATIONAL_TOOL_IDS = new Set([
  'git-memo',
  'http-status',
  'keycode-info',
  'chmod-calculator',
  'crontab-explainer',
]);

function mapCatalogToolCategory(tool: ToolDefinition): UnifiedCategoryId {
  if (EDUCATIONAL_TOOL_IDS.has(tool.id)) {
    return 'educational';
  }
  switch (tool.category) {
    case 'Converter':
      return 'converter';
    case 'PDF Studio':
    case 'Images & SVG':
    case 'Audio & Video':
      return 'pdf-media';
    case 'Crypto':
      return 'crypto';
    case 'Development':
    case 'Web':
      return 'developer';
    case 'Network':
    case 'Math & Time':
    case 'Text & Data':
      return 'educational';
  }
}

function mapCyberOpCategory(op: CyberOperation): UnifiedCategoryId {
  switch (op.category) {
    case 'Crypto & Hashing':
      return 'crypto';
    case 'Web & Parsing':
      return 'developer';
    case 'Encoding & Data':
    case 'Ciphers & XOR':
    case 'Compression':
    case 'Forensics & Analysis':
      return 'cyber-security';
  }
}

function buildUnifiedCatalog(): UnifiedToolItem[] {
  const items: UnifiedToolItem[] = [];

  // 1. Flagship Downloader
  items.push({
    id: 'universal-downloader',
    name: 'Universal Media Downloader',
    description:
      'Paste any YouTube, Vimeo, TikTok, Instagram, SoundCloud, or direct media URL to inspect views, upload date, channel name, and download Video, Audio, or HD Thumbnails.',
    href: '/downloader',
    categoryId: 'downloader',
    categoryLabel: 'Downloader',
    toolType: 'Downloader',
    keywords: [
      'downloader',
      'youtube',
      'video',
      'audio',
      'thumbnail',
      'mp4',
      'mp3',
      'yt-dlp',
      'vimeo',
      'tiktok',
      'instagram',
      'soundcloud',
      'views',
      'quality',
    ],
    featured: true,
  });

  // 2. Utility & Media Catalog (64 distinct tools, zero duplicate hrefs)
  for (const tool of ALL_TOOLS_CATALOG) {
    const categoryId = mapCatalogToolCategory(tool);
    const meta = CATEGORY_MAP.get(categoryId)!;
    const isXOnly = tool.suite === 'x-tools';
    const href = isXOnly ? `/xtools/${tool.id}` : `/iTTools/${tool.id}`;
    const extraKeywords: string[] = [
      tool.id,
      tool.category.toLowerCase(),
      meta.label.toLowerCase(),
      meta.toolType.toLowerCase(),
    ];

    if (tool.id === 'web-server') {
      extraKeywords.push(
        'web server',
        'rustdesk',
        'rust desk',
        'hbbs',
        'hbbr',
        'remote desktop',
        'self-hosted',
        'docker-compose',
        'nginx',
      );
    }
    if (tool.id === 'image-to-pdf') {
      extraKeywords.push('pdfgenrator', 'pdf generator', 'pdf maker', 'convert image to pdf');
    }
    if (tool.id === 'qr-code' || tool.id === 'wifi-qr') {
      extraKeywords.push('qrcode', 'barcode', 'scanner');
    }
    if (tool.id === 'phone-formatter') {
      extraKeywords.push('pakistan', 'whatsapp', '923', '03xx');
    }
    if (categoryId === 'educational') {
      extraKeywords.push('study', 'learning', 'calculator', 'reference', 'math', 'network');
    }

    items.push({
      id: `tool-${tool.id}`,
      name:
        tool.id === 'image-to-pdf'
          ? 'PDF Generator (Image to PDF)'
          : tool.name,
      description: tool.description,
      href,
      categoryId,
      categoryLabel: meta.label,
      toolType: meta.toolType,
      keywords: extraKeywords,
      featured: tool.id === 'web-server' || tool.id === 'image-to-pdf',
    });
  }

  // 3. Cyber Multi-Step Recipe Workbench + 46 Operations
  items.push({
    id: 'cyber-recipe-workbench',
    name: 'Cyber Recipe Workbench',
    description:
      'Chain multiple encoding, cipher, compression, hashing, and forensics operations together in one interactive multi-step pipeline.',
    href: '/cybertools/recipe-workbench',
    categoryId: 'cyber-security',
    categoryLabel: 'Cyber Tools',
    toolType: 'Cyber',
    keywords: ['cyberchef', 'recipe', 'workbench', 'pipeline', 'chain', 'cyber'],
    featured: true,
  });

  for (const op of CYBER_OPERATIONS) {
    const categoryId = mapCyberOpCategory(op);
    const meta = CATEGORY_MAP.get(categoryId)!;
    items.push({
      id: `cyber-${op.id}`,
      name: op.name,
      description: op.description,
      href: `/cybertools/${op.id}`,
      categoryId,
      categoryLabel: meta.label,
      toolType: meta.toolType,
      keywords: [
        op.id,
        op.category.toLowerCase(),
        'cyberchef',
        'cyber',
        meta.label.toLowerCase(),
        meta.toolType.toLowerCase(),
      ],
    });
  }

  // 4. Commerce & POS Full-Stack Applications
  items.push(
    {
      id: 'app-almumtaz',
      name: 'Al Mumtaz Electronics Store',
      description:
        'Pakistani appliances storefront with PKR pricing, instant installment calculator, smart cart, and WhatsApp order checkout.',
      href: '/almumtaz?autostart=1',
      categoryId: 'apps',
      categoryLabel: 'Commerce & POS',
      toolType: 'Commerce',
      keywords: [
        'almumtaz',
        'electronics',
        'store',
        'ecommerce',
        'commerce',
        'pkr',
        'appliances',
        'whatsapp',
        'shop',
      ],
      featured: true,
    },
    {
      id: 'app-restaurant-pos',
      name: 'Restaurant POS System',
      description:
        'Live table management, kitchen order tickets (KOT), Pakistani dining menu, tax & discount billing, and printable PKR receipts.',
      href: '/pos/restaurant',
      categoryId: 'apps',
      categoryLabel: 'Commerce & POS',
      toolType: 'Commerce',
      keywords: [
        'restaurant',
        'pos',
        'commerce',
        'billing',
        'kot',
        'kitchen',
        'tables',
        'receipt',
        'pkr',
      ],
      featured: true,
    },
  );

  const categoryRank = new Map<UnifiedCategoryId, number>(
    UNIFIED_CATEGORIES.map((c, idx) => [c.id, idx]),
  );

  const pdfMediaOrder = new Map<string, number>([
    ['tool-image-to-pdf', 1],
    ['tool-pdf-merge', 2],
    ['tool-pdf-split', 3],
    ['tool-pdf-inspector', 4],
    ['tool-image-cropper', 5],
    ['tool-id-photo', 6],
    ['tool-audio-trimmer', 7],
    ['tool-qr-code', 8],
    ['tool-wifi-qr', 9],
    ['tool-svg-placeholder', 10],
  ]);

  return items.sort((a, b) => {
    const catDiff =
      (categoryRank.get(a.categoryId) ?? 99) -
      (categoryRank.get(b.categoryId) ?? 99);
    if (catDiff !== 0) return catDiff;
    if (a.categoryId === 'pdf-media' && b.categoryId === 'pdf-media') {
      return (pdfMediaOrder.get(a.id) ?? 99) - (pdfMediaOrder.get(b.id) ?? 99);
    }
    return 0;
  });
}

const CACHED_UNIFIED_TOOLS: UnifiedToolItem[] = buildUnifiedCatalog();

export function getAllUnifiedTools(): UnifiedToolItem[] {
  return CACHED_UNIFIED_TOOLS;
}

export function getUnifiedCategories(): UnifiedCategoryMeta[] {
  return UNIFIED_CATEGORIES;
}

export function getCategoryCounts(
  tools: UnifiedToolItem[] = CACHED_UNIFIED_TOOLS,
): Record<UnifiedCategoryId, number> {
  const counts: Record<UnifiedCategoryId, number> = {
    downloader: 0,
    converter: 0,
    'pdf-media': 0,
    'cyber-security': 0,
    crypto: 0,
    developer: 0,
    educational: 0,
    apps: 0,
  };
  for (const item of tools) {
    counts[item.categoryId] += 1;
  }
  return counts;
}

function scoreToolMatch(tool: UnifiedToolItem, tokens: string[], rawQuery: string): number {
  const name = tool.name.toLowerCase();
  const category = tool.categoryLabel.toLowerCase();
  const toolType = tool.toolType.toLowerCase();
  const desc = tool.description.toLowerCase();
  const keywords = tool.keywords.join(' ').toLowerCase();
  const haystack = `${name} ${category} ${toolType} ${desc} ${keywords}`;

  for (const token of tokens) {
    if (!haystack.includes(token)) {
      return 0;
    }
  }

  let score = 10;
  if (name === rawQuery) score += 120;
  else if (name.startsWith(rawQuery)) score += 80;
  else if (name.includes(rawQuery)) score += 55;

  if (toolType === rawQuery) score += 60;
  else if (toolType.includes(rawQuery) || category.includes(rawQuery)) score += 42;
  if (keywords.includes(rawQuery)) score += 30;
  if (desc.includes(rawQuery)) score += 15;
  if (tool.featured) score += 6;

  return score;
}

export function searchUnifiedTools(
  query: string,
  categoryFilter: UnifiedCategoryId | 'all' = 'all',
): UnifiedToolItem[] {
  const base =
    categoryFilter === 'all'
      ? CACHED_UNIFIED_TOOLS
      : CACHED_UNIFIED_TOOLS.filter((item) => item.categoryId === categoryFilter);

  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return base;
  }

  const tokens = normalized.split(/\s+/).filter(Boolean);
  const scored: { item: UnifiedToolItem; score: number }[] = [];

  for (const item of base) {
    const score = scoreToolMatch(item, tokens, normalized);
    if (score > 0) {
      scored.push({ item, score });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name));
  return scored.map((entry) => entry.item);
}

export function groupToolsByCategory(
  tools: UnifiedToolItem[],
): UnifiedCategoryGroup[] {
  const byCat = new Map<UnifiedCategoryId, UnifiedToolItem[]>();
  for (const tool of tools) {
    const bucket = byCat.get(tool.categoryId);
    if (bucket) {
      bucket.push(tool);
    } else {
      byCat.set(tool.categoryId, [tool]);
    }
  }

  const groups: UnifiedCategoryGroup[] = [];
  for (const category of UNIFIED_CATEGORIES) {
    const list = byCat.get(category.id);
    if (list && list.length > 0) {
      groups.push({ category, tools: list });
    }
  }
  return groups;
}
