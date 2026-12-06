import { normalizePakistaniPhone } from '@/lib/contactValidation';
import { ZAHID_CV_DATA } from '@/lib/cvData';

export interface SocialUsernames {
  github: string;
  linkedin: string;
  instagram: string;
  x: string;
  youtube: string;
}

export interface EnvProfileConfig {
  fullName: string;
  fatherName: string;
  title: string;
  tagline: string;
  address: string;
  location: string;
  availability: string;
  email: string;
  phone: string;
  whatsappNormalized: string;
  cvPath: string;
  portraitUrl: string;
  socialUsernames: SocialUsernames;
}

export interface SocialProfileLink {
  platform: 'GitHub' | 'LinkedIn' | 'Instagram' | 'X' | 'YouTube';
  username: string;
  url: string;
}

export const DEVELOPER_NAME = ZAHID_CV_DATA.fullName;
export const DEVELOPER_CONTACT = ZAHID_CV_DATA.phoneE164;
export const DEVELOPER_WHATSAPP = ZAHID_CV_DATA.whatsappNormalized;

function cleanUsername(raw: string | undefined, fallback: string): string {
  const trimmed = (raw || '').trim().replace(/^@+/, '');
  return trimmed || fallback;
}

/**
 * Returns default portfolio profile values populated from Zahid Hussain's CV.
 */
export function getDefaultProfile(): EnvProfileConfig {
  const rawPhone = DEVELOPER_CONTACT;
  const normalized = normalizePakistaniPhone(rawPhone);

  return {
    fullName: ZAHID_CV_DATA.fullName,
    fatherName: ZAHID_CV_DATA.fatherName,
    title: ZAHID_CV_DATA.title,
    tagline: ZAHID_CV_DATA.summary,
    address: ZAHID_CV_DATA.address,
    location: ZAHID_CV_DATA.locationShort,
    availability: 'Available for E-Commerce, Web Implementation & Digital Advertising Projects',
    email: ZAHID_CV_DATA.email,
    phone: rawPhone,
    whatsappNormalized: normalized || DEVELOPER_WHATSAPP,
    cvPath: '/api/cv',
    portraitUrl: '/assets/aistudio/Snapchat-1361951183_63f5b6aa.jpg',
    socialUsernames: {
      github: 'ZahidAshiqusa',
      linkedin: 'zahid-hussain',
      instagram: 'zahidashiqusa',
      x: 'zahidashiqusa',
      youtube: 'zahidashiqusa',
    },
  };
}

/**
 * Resolves social media usernames into clean display handles and profile URLs.
 */
export function buildSocialLinks(
  usernames: SocialUsernames,
): SocialProfileLink[] {
  const links: SocialProfileLink[] = [];

  if (usernames.github) {
    const handle = cleanUsername(usernames.github, '');
    if (handle) {
      links.push({
        platform: 'GitHub',
        username: `@${handle}`,
        url: `https://github.com/${encodeURIComponent(handle)}`,
      });
    }
  }

  if (usernames.linkedin) {
    const handle = cleanUsername(usernames.linkedin, '');
    if (handle) {
      links.push({
        platform: 'LinkedIn',
        username: `in/${handle}`,
        url: `https://linkedin.com/in/${encodeURIComponent(handle)}`,
      });
    }
  }

  if (usernames.instagram) {
    const handle = cleanUsername(usernames.instagram, '');
    if (handle) {
      links.push({
        platform: 'Instagram',
        username: `@${handle}`,
        url: `https://instagram.com/${encodeURIComponent(handle)}`,
      });
    }
  }

  if (usernames.x) {
    const handle = cleanUsername(usernames.x, '');
    if (handle) {
      links.push({
        platform: 'X',
        username: `@${handle}`,
        url: `https://x.com/${encodeURIComponent(handle)}`,
      });
    }
  }

  if (usernames.youtube) {
    const handle = cleanUsername(usernames.youtube, '');
    if (handle) {
      links.push({
        platform: 'YouTube',
        username: `@${handle}`,
        url: `https://youtube.com/@${encodeURIComponent(handle)}`,
      });
    }
  }

  return links;
}
