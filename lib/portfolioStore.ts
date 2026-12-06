import fs from 'node:fs/promises';
import path from 'node:path';
import type { SupabaseClient } from '@supabase/supabase-js';
import { getDefaultProfile, type EnvProfileConfig } from '@/lib/envProfile';
import { normalizePakistaniPhone } from '@/lib/contactValidation';
import { resolveConfinedDataFile } from '@/lib/adminAuth';
import {
  createSupabaseServerClient,
  PORTFOLIO_ROW_ID,
  PORTFOLIO_TABLE,
} from '@/lib/supabaseServer';
import {
  portfolioData,
  type PortfolioProject,
  type PortfolioStaticData,
} from '@/lib/portfolioData';

export interface PortfolioBundle {
  profile: EnvProfileConfig;
  content: PortfolioStaticData;
  hasOverrides: boolean;
  storage: 'supabase' | 'local-preview';
}

interface StoredOverrides {
  profile?: Partial<EnvProfileConfig>;
  content?: {
    roles?: string[];
    about?: Partial<PortfolioStaticData['about']>;
    projects?: PortfolioProject[];
  };
  updatedAt?: string;
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const OVERRIDES_FILENAME = 'portfolio-overrides.json';

const ALLOWED_CATEGORIES: PortfolioProject['category'][] = [
  'Full-Stack & Commerce',
  'POS & Operations',
  'Developer Utilities',
  'Cybersecurity & Crypto',
  'Media & Downloads',
  'Gaming UI & Systems',
  'Full-Stack & AI',
  'Web Application',
  'Automation & Systems',
];

const ALLOWED_ACCENTS: PortfolioProject['accent'][] = [
  'cyan',
  'violet',
  'indigo',
  'rose',
];

export function sanitizeSafeUrl(
  raw: unknown,
  fallback: string,
  allowRelativePath: boolean = false,
): string {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  if (!trimmed) return fallback;

  if (allowRelativePath && trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return fallback;
  } catch {
    return fallback;
  }
}

function cleanText(raw: unknown, fallback: string, maxLen = 500): string {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed.slice(0, maxLen) : fallback;
}

function cleanHandle(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  return raw.trim().replace(/^@+/, '').slice(0, 64);
}

function mergeBundle(
  baseProfile: EnvProfileConfig,
  baseContent: PortfolioStaticData,
  overrides: StoredOverrides | null,
  storage: 'supabase' | 'local-preview',
): PortfolioBundle {
  if (!overrides) {
    return {
      profile: baseProfile,
      content: baseContent,
      hasOverrides: false,
      storage,
    };
  }

  const p = overrides.profile ?? {};
  const rawPhone = cleanText(p.phone, baseProfile.phone, 24);
  const normalizedPhone = normalizePakistaniPhone(rawPhone);

  const mergedProfile: EnvProfileConfig = {
    fullName: cleanText(p.fullName, baseProfile.fullName, 120),
    fatherName: cleanText(p.fatherName, baseProfile.fatherName, 120),
    title: cleanText(p.title, baseProfile.title, 160),
    tagline: cleanText(p.tagline, baseProfile.tagline, 320),
    address: cleanText(p.address, baseProfile.address, 240),
    location: cleanText(p.location, baseProfile.location, 120),
    availability: cleanText(p.availability, baseProfile.availability, 160),
    email: cleanText(p.email, baseProfile.email, 160),
    phone: rawPhone,
    whatsappNormalized: normalizedPhone || baseProfile.whatsappNormalized,
    cvPath: sanitizeSafeUrl(p.cvPath, baseProfile.cvPath, true),
    portraitUrl: sanitizeSafeUrl(p.portraitUrl, baseProfile.portraitUrl, true),
    socialUsernames: {
      github: cleanHandle(
        p.socialUsernames?.github,
        baseProfile.socialUsernames.github,
      ),
      linkedin: cleanHandle(
        p.socialUsernames?.linkedin,
        baseProfile.socialUsernames.linkedin,
      ),
      instagram: cleanHandle(
        p.socialUsernames?.instagram,
        baseProfile.socialUsernames.instagram,
      ),
      x: cleanHandle(p.socialUsernames?.x, baseProfile.socialUsernames.x),
      youtube: cleanHandle(
        p.socialUsernames?.youtube,
        baseProfile.socialUsernames.youtube,
      ),
    },
  };

  const c = overrides.content ?? {};
  const cleanRoles =
    Array.isArray(c.roles) && c.roles.length > 0
      ? c.roles
          .filter((r): r is string => typeof r === 'string' && r.trim().length > 0)
          .map((r) => r.trim().slice(0, 100))
          .slice(0, 8)
      : baseContent.roles;

  const aboutOverride = c.about ?? {};
  const cleanStats =
    Array.isArray(aboutOverride.stats) && aboutOverride.stats.length > 0
      ? aboutOverride.stats.slice(0, 3).map((s, idx) => {
          const fallbackStat =
            baseContent.about.stats[idx] ?? baseContent.about.stats[0];
          return {
            label: cleanText(s?.label, fallbackStat.label, 40),
            value: cleanText(s?.value, fallbackStat.value, 24),
            detail: cleanText(s?.detail, fallbackStat.detail, 80),
          };
        })
      : baseContent.about.stats;

  const cleanProjects =
    Array.isArray(c.projects) && c.projects.length > 0
      ? c.projects.slice(0, 12).map((proj, idx) => {
          const fallbackProj =
            baseContent.projects[idx] ?? baseContent.projects[0];
          const category = ALLOWED_CATEGORIES.includes(proj.category)
            ? proj.category
            : fallbackProj.category;
          const accent = ALLOWED_ACCENTS.includes(proj.accent)
            ? proj.accent
            : fallbackProj.accent;
          const techStack = Array.isArray(proj.techStack)
            ? proj.techStack
                .filter(
                  (t): t is string => typeof t === 'string' && t.trim().length > 0,
                )
                .map((t) => t.trim().slice(0, 40))
                .slice(0, 10)
            : fallbackProj.techStack;

          return {
            id: cleanText(proj.id, `mission-${idx + 1}`, 60),
            name: cleanText(proj.name, fallbackProj.name, 100),
            category,
            summary: cleanText(proj.summary, fallbackProj.summary, 320),
            problemSolved: cleanText(
              proj.problemSolved,
              fallbackProj.problemSolved,
              320,
            ),
            impact: cleanText(proj.impact, fallbackProj.impact, 320),
            techStack: techStack.length > 0 ? techStack : fallbackProj.techStack,
            metrics: cleanText(proj.metrics, fallbackProj.metrics, 140),
            kpiValue: cleanText(proj.kpiValue, fallbackProj.kpiValue, 24),
            kpiLabel: cleanText(proj.kpiLabel, fallbackProj.kpiLabel, 40),
            status: cleanText(proj.status, fallbackProj.status, 32),
            year: cleanText(proj.year, fallbackProj.year, 12),
            liveUrl: sanitizeSafeUrl(proj.liveUrl, fallbackProj.liveUrl, true),
            githubUrl: sanitizeSafeUrl(
              proj.githubUrl,
              fallbackProj.githubUrl,
              false,
            ),
            accent,
          };
        })
      : baseContent.projects;

  const mergedContent: PortfolioStaticData = {
    ...baseContent,
    roles: cleanRoles.length > 0 ? cleanRoles : baseContent.roles,
    about: {
      shortBio: cleanText(
        aboutOverride.shortBio,
        baseContent.about.shortBio,
        500,
      ),
      extendedBio: cleanText(
        aboutOverride.extendedBio,
        baseContent.about.extendedBio,
        600,
      ),
      corePhilosophy: cleanText(
        aboutOverride.corePhilosophy,
        baseContent.about.corePhilosophy,
        300,
      ),
      stats: cleanStats,
    },
    projects: cleanProjects,
  };

  return {
    profile: mergedProfile,
    content: mergedContent,
    hasOverrides: true,
    storage,
  };
}

export async function loadPortfolioBundle(
  env: Record<string, string | undefined> = process.env,
  baseDir: string = DATA_DIR,
  supabaseOverride?: SupabaseClient | null,
): Promise<PortfolioBundle> {
  const baseProfile = getDefaultProfile();
  const supabase =
    supabaseOverride !== undefined
      ? supabaseOverride
      : createSupabaseServerClient(env);

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from(PORTFOLIO_TABLE)
        .select('profile, content')
        .eq('id', PORTFOLIO_ROW_ID)
        .maybeSingle();

      if (!error && data) {
        return mergeBundle(
          baseProfile,
          portfolioData,
          {
            profile: data.profile as Partial<EnvProfileConfig> | undefined,
            content: data.content as StoredOverrides['content'] | undefined,
          },
          'supabase',
        );
      }
    } catch {
      // Fall through cleanly to default portfolio if Supabase table is not yet initialized
    }
    return mergeBundle(baseProfile, portfolioData, null, 'supabase');
  }

  try {
    const filePath = resolveConfinedDataFile(OVERRIDES_FILENAME, baseDir);
    const raw = await fs.readFile(filePath, 'utf8');
    const parsed = JSON.parse(raw) as StoredOverrides;
    return mergeBundle(baseProfile, portfolioData, parsed, 'local-preview');
  } catch {
    return mergeBundle(baseProfile, portfolioData, null, 'local-preview');
  }
}

export async function savePortfolioOverrides(
  input: {
    profile?: Partial<EnvProfileConfig>;
    content?: {
      roles?: string[];
      about?: Partial<PortfolioStaticData['about']>;
      projects?: PortfolioProject[];
    };
  },
  env: Record<string, string | undefined> = process.env,
  baseDir: string = DATA_DIR,
  supabaseOverride?: SupabaseClient | null,
): Promise<PortfolioBundle> {
  const baseProfile = getDefaultProfile();
  const supabase =
    supabaseOverride !== undefined
      ? supabaseOverride
      : createSupabaseServerClient(env);

  const storage: 'supabase' | 'local-preview' = supabase
    ? 'supabase'
    : 'local-preview';

  const candidate: StoredOverrides = {
    profile: input.profile,
    content: input.content,
    updatedAt: new Date().toISOString(),
  };

  const validated = mergeBundle(baseProfile, portfolioData, candidate, storage);
  const cleanStored: StoredOverrides = {
    profile: validated.profile,
    content: {
      roles: validated.content.roles,
      about: validated.content.about,
      projects: validated.content.projects,
    },
    updatedAt: candidate.updatedAt,
  };

  if (supabase) {
    const { error } = await supabase.from(PORTFOLIO_TABLE).upsert(
      {
        id: PORTFOLIO_ROW_ID,
        profile: cleanStored.profile,
        content: cleanStored.content,
        updated_at: cleanStored.updatedAt,
      },
      { onConflict: 'id' },
    );

    if (error) {
      throw new Error(
        'Failed to save portfolio data on Supabase. Ensure portfolio_state table exists (see supabase/schema.sql) and SUPABASE_SERVICE_ROLE_KEY is valid.',
      );
    }

    return validated;
  }

  const safeBase = path.resolve(baseDir);
  await fs.mkdir(safeBase, { recursive: true });
  const filePath = resolveConfinedDataFile(OVERRIDES_FILENAME, safeBase);
  await fs.writeFile(filePath, JSON.stringify(cleanStored, null, 2), 'utf8');
  return validated;
}

export async function resetPortfolioOverrides(
  env: Record<string, string | undefined> = process.env,
  baseDir: string = DATA_DIR,
  supabaseOverride?: SupabaseClient | null,
): Promise<PortfolioBundle> {
  const supabase =
    supabaseOverride !== undefined
      ? supabaseOverride
      : createSupabaseServerClient(env);

  if (supabase) {
    const { error } = await supabase
      .from(PORTFOLIO_TABLE)
      .delete()
      .eq('id', PORTFOLIO_ROW_ID);

    if (error) {
      throw new Error('Failed to reset portfolio data on Supabase.');
    }

    return mergeBundle(getDefaultProfile(), portfolioData, null, 'supabase');
  }

  try {
    const filePath = resolveConfinedDataFile(OVERRIDES_FILENAME, baseDir);
    await fs.unlink(filePath);
  } catch {
    // Ignore when no override file exists
  }
  return mergeBundle(getDefaultProfile(), portfolioData, null, 'local-preview');
}
