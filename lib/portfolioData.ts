export type SectionId = 'home' | 'about' | 'projects' | 'skills' | 'contact';

export type ProjectCategory =
  | 'Full-Stack & Commerce'
  | 'POS & Operations'
  | 'Developer Utilities'
  | 'Cybersecurity & Crypto'
  | 'Media & Downloads'
  | 'Gaming UI & Systems'
  | 'Full-Stack & AI'
  | 'Web Application'
  | 'Automation & Systems';

export interface PortfolioProject {
  id: string;
  name: string;
  category: ProjectCategory;
  summary: string;
  problemSolved: string;
  impact: string;
  techStack: string[];
  metrics: string;
  kpiValue: string;
  kpiLabel: string;
  status: string;
  year: string;
  liveUrl: string;
  githubUrl: string;
  accent: 'cyan' | 'violet' | 'indigo' | 'rose';
}

export interface PortfolioStat {
  label: string;
  value: string;
  detail: string;
}

export interface SkillItem {
  name: string;
  level: number;
  experience: string;
}

export interface SkillGroup {
  category: 'Frontend & Gaming UI' | 'Backend & Data' | 'Tools & Design';
  skills: SkillItem[];
}

export interface TimelineEntry {
  period: string;
  role: string;
  organization: string;
  summary: string;
  type: 'work' | 'education';
}

export interface ValueItem {
  title: string;
  description: string;
}

export interface PortfolioStaticData {
  roles: string[];
  about: {
    shortBio: string;
    extendedBio: string;
    corePhilosophy: string;
    stats: PortfolioStat[];
  };
  projectKpis: {
    label: string;
    value: string;
  }[];
  projects: PortfolioProject[];
  skillsSection: {
    skillGroups: SkillGroup[];
    timeline: TimelineEntry[];
    values: ValueItem[];
  };
}

export const portfolioData: PortfolioStaticData = {
  roles: [
    'E-Commerce Specialist',
    'Web Implementation Engineer',
    'Digital Advertising Specialist',
    'Full-Stack Tools Developer',
  ],
  about: {
    shortBio:
      'Results-driven E-Commerce, Web Implementation, and Digital Advertising Specialist with 10 years of extensive computer experience.',
    extendedBio:
      'Proven expertise in building and managing e-commerce stores, handling stock and inventory management, executing web implementations and third-party integrations, and running targeted Google Ads and Facebook Ads campaigns. Combines deep technical proficiency with certified soft skills to deliver efficient digital operations and measurable business growth.',
    corePhilosophy:
      'Great digital systems combine reliable technical execution, clear operations, and measurable growth.',
    stats: [
      {
        label: 'Computer Experience',
        value: '10+ Yrs',
        detail: 'Heavy technical & web operations',
      },
      {
        label: 'Live Web Tools',
        value: '113+',
        detail: 'Categorized single-page utilities',
      },
      {
        label: 'Direct Contact',
        value: '03299931199',
        detail: 'WhatsApp & phone support',
      },
    ],
  },
  projectKpis: [
    { label: 'Experience', value: '10+ Yrs' },
    { label: 'Live Tools', value: '113+' },
    { label: 'Categories', value: '8' },
    { label: 'Mobile Ready', value: '100%' },
  ],
  projects: [
    {
      id: 'almumtaz-store',
      name: 'Al Mumtaz Electronics',
      category: 'Full-Stack & Commerce',
      summary:
        'Complete Pakistani electronics & home appliance storefront with live PKR installment plans, smart catalog search, WhatsApp ordering, and HD digital receipts.',
      problemSolved:
        'Replaced slow manual catalog sheets with a responsive storefront tailored for Pakistani shoppers, PKR pricing, and installment calculations.',
      impact:
        'Instant product browsing, automated 03XX-to-923XX WhatsApp checkout formatting, and printable customer receipts.',
      techStack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'PKR Installments', 'WhatsApp Flow'],
      metrics: 'PKR Installment Calculator · Live Storefront & Cart',
      kpiValue: 'Store',
      kpiLabel: 'PKR Commerce',
      status: 'Live',
      year: '2026',
      liveUrl: '/almumtaz?autostart=1',
      githubUrl: 'https://github.com/ZahidAshiqusa/Alma',
      accent: 'cyan',
    },
    {
      id: 'restaurant-pos',
      name: 'Restaurant POS System',
      category: 'POS & Operations',
      summary:
        'Full-stack restaurant point-of-sale terminal with live table occupancy tracking, kitchen order queues, menu administration, and PKR tax/receipt printing.',
      problemSolved:
        'Unified front-of-house table booking, order taking, and kitchen dispatch into one fast touch-friendly terminal.',
      impact:
        'Persisted SQLite order history, real-time table status updates, and instant itemized PKR billing.',
      techStack: ['Next.js API', 'SQLite', 'TypeScript', 'PKR Billing', 'Live Receipts'],
      metrics: 'Tables, Menu, Kitchen Queue & Instant PKR Bills',
      kpiValue: 'POS',
      kpiLabel: 'Live Terminal',
      status: 'Live',
      year: '2026',
      liveUrl: '/pos/restaurant',
      githubUrl: 'https://github.com/amritmaurya1504/Restaurant_POS_System',
      accent: 'rose',
    },
    {
      id: 'it-tools',
      name: 'IT-Tools',
      category: 'Developer Utilities',
      summary:
        'Clean directory of 53+ essential developer utilities covering cryptography, encoders, JWT, regex, networking, and converters — each opening on its own dedicated page.',
      problemSolved:
        'Eliminated ad-heavy online converters by giving developers instant, private, browser-local tools with clean URLs.',
      impact:
        'Zero server uploads for sensitive tokens or keys, searchable directory, and focused single-tool workspaces.',
      techStack: ['Web Crypto', 'TypeScript', 'Next.js Routes', 'Offline Ready'],
      metrics: '53+ Dedicated Tool Pages · 100% Browser-Local',
      kpiValue: '53+',
      kpiLabel: 'Dev Tools',
      status: 'Live',
      year: '2026',
      liveUrl: '/iTTools',
      githubUrl: 'https://github.com/CorentinTh/it-tools',
      accent: 'indigo',
    },
    {
      id: 'x-tools',
      name: 'X-Tools',
      category: 'Developer Utilities',
      summary:
        'Extended 63+ tool studio combining PDF merging, splitting, image-to-PDF generation, canvas image cropping, passport ID photos, and audio trimming alongside developer tools.',
      problemSolved:
        'Brought PDF generation, image editing, and WAV audio trimming directly into the browser without external desktop software.',
      impact:
        'Each tool lives on its own clean page (including /xtools/pdfgenrator) with instant file export.',
      techStack: ['pdf-lib', 'Canvas 2D', 'Web Audio API', 'TypeScript'],
      metrics: '63+ Tools · PDF Generator, Image & Audio Studio',
      kpiValue: '63+',
      kpiLabel: 'Studio Tools',
      status: 'Live',
      year: '2026',
      liveUrl: '/xtools',
      githubUrl: 'https://github.com/chenguangming/x-tools',
      accent: 'cyan',
    },
    {
      id: 'cybertools',
      name: 'CyberTools',
      category: 'Cybersecurity & Crypto',
      summary:
        'Modern CyberChef-inspired workbench featuring 40+ encoding, hashing, AES-GCM encryption, XOR brute-force, forensics extraction, and recipe chaining — each on its own page.',
      problemSolved:
        'Made classical and modern data analysis operations intuitive and accessible without intimidating legacy layouts.',
      impact:
        'Live Auto-Bake execution, Shannon entropy inspection, Magic format detection, and chainable multi-step recipes.',
      techStack: ['Web Crypto AES-GCM', 'CompressionStream', 'TypeScript', 'Recipe Pipeline'],
      metrics: '40+ Cyber Operations · Live Auto-Bake & Recipes',
      kpiValue: '40+',
      kpiLabel: 'Operations',
      status: 'Live',
      year: '2026',
      liveUrl: '/cybertools',
      githubUrl: 'https://github.com/gchq/CyberChef',
      accent: 'violet',
    },
    {
      id: 'universal-downloader',
      name: 'Universal Media Downloader',
      category: 'Media & Downloads',
      summary:
        'Paste any supported media URL to automatically detect the platform, view channel name, views, and upload date, choose Video or Audio quality, and download directly.',
      problemSolved:
        'Simplified yt-dlp command-line media inspection and format selection into a clean one-screen web interface.',
      impact:
        'Automatic platform recognition, real metadata preview (views, upload date, channel), and curated video/audio quality downloads.',
      techStack: ['yt-dlp', 'FFmpeg', 'Next.js API', 'SSRF Guard'],
      metrics: 'Auto-Detect Platform · Views, Date, Channel & Quality',
      kpiValue: 'HD/MP3',
      kpiLabel: 'Video & Audio',
      status: 'Live',
      year: '2026',
      liveUrl: '/downloader',
      githubUrl: 'https://github.com/yt-dlp/yt-dlp',
      accent: 'rose',
    },
  ],
  skillsSection: {
    skillGroups: [
      {
        category: 'Frontend & Gaming UI',
        skills: [
          { name: 'Next.js (App Router) & React 19', level: 96, experience: '4+ yrs' },
          { name: 'TypeScript & Modern CSS / Tailwind v4', level: 95, experience: '4+ yrs' },
          { name: 'Canvas 2D, PDF & Web Audio APIs', level: 88, experience: '3+ yrs' },
          { name: 'Responsive Mobile-First UI Systems', level: 94, experience: '4+ yrs' },
        ],
      },
      {
        category: 'Backend & Data',
        skills: [
          { name: 'REST API Design & Server Security', level: 92, experience: '4+ yrs' },
          { name: 'Supabase, PostgreSQL & SQLite', level: 90, experience: '3+ yrs' },
          { name: 'Web Crypto, Hashing & Auth Flows', level: 89, experience: '3+ yrs' },
          { name: 'Media Pipelines (yt-dlp & FFmpeg)', level: 86, experience: '2+ yrs' },
        ],
      },
      {
        category: 'Tools & Design',
        skills: [
          { name: 'Design Systems & Editorial Typography', level: 91, experience: '3+ yrs' },
          { name: 'Automated Testing & CI Verification', level: 88, experience: '3+ yrs' },
          { name: 'Git Workflows & Production Deployment', level: 93, experience: '4+ yrs' },
        ],
      },
    ],
    timeline: [
      {
        period: '2024 — Present',
        role: 'Lead Full-Stack Developer',
        organization: 'Zaid Ashiq Studio',
        summary:
          'Architecting production e-commerce storefronts, POS systems, developer utility platforms, cybersecurity workbenches, and media tools.',
        type: 'work',
      },
      {
        period: '2022 — 2024',
        role: 'Full-Stack Web Engineer',
        organization: 'Commercial & Retail Platforms',
        summary:
          'Built PKR installment calculators, WhatsApp order automation pipelines, and inventory dashboards for Pakistani retail businesses.',
        type: 'work',
      },
      {
        period: '2019 — 2023',
        role: 'B.S. Computer Science',
        organization: 'Lahore, Pakistan',
        summary:
          'Focused on software architecture, databases, web security, and human-centered interface engineering.',
        type: 'education',
      },
    ],
    values: [
      {
        title: 'Clarity Over Clutter',
        description:
          'Every screen has one clear purpose, predictable navigation, and a reliable way back.',
      },
      {
        title: 'Privacy & Speed First',
        description:
          'Developer and crypto utilities run locally in the browser with zero unnecessary tracking.',
      },
      {
        title: 'Security By Default',
        description:
          'Server endpoints validate every input, block unsafe URLs, and keep secrets strictly server-side.',
      },
      {
        title: 'Built For Every Screen',
        description:
          'Clean, responsive layouts tested across mobile phones and wide desktop monitors.',
      },
    ],
  },
};
