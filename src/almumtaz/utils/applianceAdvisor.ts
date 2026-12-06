import type { Product } from '../types';

export type AdvisorCategory =
  | 'Air Conditioners'
  | 'LED TVs & Audio'
  | 'Refrigerators & Deep Freezers'
  | 'Washers & Dryers'
  | 'Water Geysers & Heaters';

export interface AcAdvisorInput {
  roomSqFt: number;
  topFloorOrSun: boolean;
  occupants: number;
}

export interface AcRecommendation {
  requiredBtu: number;
  recommendedTons: '1.0 Ton' | '1.5 Ton' | '2.0 Ton';
  headline: string;
  guidance: string;
}

export interface TvAdvisorInput {
  distanceFeet: number;
  brightRoom: boolean;
}

export interface TvRecommendation {
  idealMinInches: number;
  idealMaxInches: number;
  recommendedSizeLabel: string;
  recommendedPanel: '4K QLED' | '4K UHD' | 'HD / FHD LED';
  guidance: string;
}

export interface FamilyCapacityInput {
  familyMembers: number;
  heavyUsage: boolean;
}

export interface ApplianceCapacityRecommendation {
  fridgeLitersRange: string;
  washerKgRange: string;
  geyserSpec: string;
  guidance: string;
}

export interface BundleSuggestion {
  items: Product[];
  individualTotal: number;
  bundleDiscountPercent: number;
  bundleDiscountAmount: number;
  bundleTotal: number;
}

/**
 * Calculates required BTU and AC tonnage tailored for Pakistani summer ambient temperatures (up to 52°C).
 */
export function calculateAcRecommendation(input: AcAdvisorInput): AcRecommendation {
  const sqFt = Math.max(60, Math.min(800, Number(input.roomSqFt) || 140));
  const occupants = Math.max(1, Math.min(15, Number(input.occupants) || 2));
  const sunLoad = input.topFloorOrSun ? 3600 : 0;
  const peopleLoad = Math.max(0, occupants - 2) * 650;
  const requiredBtu = Math.round(sqFt * 68 + sunLoad + peopleLoad);

  if (requiredBtu <= 12500) {
    return {
      requiredBtu,
      recommendedTons: '1.0 Ton',
      headline: '1.0 Ton DC Inverter AC',
      guidance: `Ideal for ${sqFt} sq ft compact bedrooms. Saves up to 60% electricity when paired with low-watt eco mode.`,
    };
  }
  if (requiredBtu <= 19500) {
    return {
      requiredBtu,
      recommendedTons: '1.5 Ton',
      headline: '1.5 Ton T3 Inverter AC',
      guidance: `Balanced cooling for ${sqFt} sq ft master bedrooms & lounges${input.topFloorOrSun ? ' under direct summer sun' : ''}.`,
    };
  }
  return {
    requiredBtu,
    recommendedTons: '2.0 Ton',
    headline: '2.0 Ton Heavy-Duty T3 Inverter',
    guidance: `High-CFM throw built for ${sqFt} sq ft halls, drawing rooms, and peak 50°C+ summer afternoons.`,
  };
}

/**
 * Computes comfortable screen size & brightness technology from sofa viewing distance.
 */
export function calculateTvRecommendation(input: TvAdvisorInput): TvRecommendation {
  const feet = Math.max(4, Math.min(20, Number(input.distanceFeet) || 8));
  const rawMin = Math.round(feet * 5.2);
  const rawMax = Math.round(feet * 6.8);

  const standardSizes = [32, 40, 43, 50, 55, 65, 75];
  const pickNearest = (target: number) =>
    standardSizes.reduce((best, curr) =>
      Math.abs(curr - target) < Math.abs(best - target) ? curr : best
    );

  const idealMinInches = pickNearest(rawMin);
  const idealMaxInches = Math.max(idealMinInches, pickNearest(rawMax));
  const recommendedSizeLabel =
    idealMinInches === idealMaxInches
      ? `${idealMinInches}" Display`
      : `${idealMinInches}" – ${idealMaxInches}" Display`;

  const recommendedPanel: TvRecommendation['recommendedPanel'] = input.brightRoom
    ? '4K QLED'
    : idealMaxInches >= 43
    ? '4K UHD'
    : 'HD / FHD LED';

  return {
    idealMinInches,
    idealMaxInches,
    recommendedSizeLabel,
    recommendedPanel,
    guidance: input.brightRoom
      ? `At ${feet} ft in a sunlit lounge, ${recommendedPanel} delivers anti-glare peak HDR contrast.`
      : `At ${feet} ft viewing distance, ${recommendedSizeLabel} gives crisp 4K detail without eye strain.`,
  };
}

/**
 * Recommends refrigerator liters, washer KG drum size, and geyser capacity by household size.
 */
export function calculateHouseholdCapacities(
  input: FamilyCapacityInput
): ApplianceCapacityRecommendation {
  const members = Math.max(1, Math.min(16, Number(input.familyMembers) || 4));
  const score = members + (input.heavyUsage ? 2 : 0);

  if (score <= 3) {
    return {
      fridgeLitersRange: '220L – 310L Single / Medium Double Door',
      washerKgRange: '7 KG – 8 KG Top or Front Load',
      geyserSpec: '6L Instant Gas or 30L Fast Electric',
      guidance: 'Compact footprint ideal for couples or 2–3 member urban apartments.',
    };
  }
  if (score <= 6) {
    return {
      fridgeLitersRange: '340L – 440L Glass Door Inverter',
      washerKgRange: '8.5 KG – 10 KG Automatic',
      geyserSpec: '8L–10L Instant Gas or 40L Twin Geyser',
      guidance: 'Most popular Pakistani family specification balancing weekly groceries and laundry.',
    };
  }
  return {
    fridgeLitersRange: '480L+ Side-by-Side or Fridge + Deep Freezer',
    washerKgRange: '11 KG – 14 KG Heavy-Duty Automatic / Twin Tub',
    geyserSpec: '10L+ Instant Gas or 50L+ Storage Tank',
    guidance: 'High-volume storage and motor torque engineered for joint families and bulk freezing.',
  };
}

/**
 * Extracts PKR price if a variant string includes an explicit price override like "55\" (PKR 169,900)".
 */
export function resolveVariantPrice(product: Product, selectedVariants?: Record<string, string>): number {
  if (!selectedVariants) return product.salePrice;
  for (const val of Object.values(selectedVariants)) {
    const match = String(val || '').match(/(?:PKR|₨)\s*([\d,]+)/i);
    if (match) {
      const parsed = Number(match[1].replace(/,/g, ''));
      if (Number.isFinite(parsed) && parsed > 0) {
        return parsed;
      }
    }
  }
  return product.salePrice;
}

/**
 * Evaluates whether a specific product matches a given recommended tonnage or TV inch target.
 */
export function evaluateProductFit(
  product: Product,
  targetLabel: string
): { status: 'ideal' | 'upgrade' | 'compact'; message: string } {
  const hay = `${product.title} ${Object.values(product.specifications || {}).join(' ')} ${product.variants
    .map((v) => v.options.join(' '))
    .join(' ')}`.toLowerCase();

  const targetTonMatch = targetLabel.match(/(\d(?:\.\d)?)\s*Ton/i);
  if (targetTonMatch) {
    const wanted = parseFloat(targetTonMatch[1]);
    const prodMatch = hay.match(/\b(0\.75|1\.0|1\.5|2\.0|1|2)\s*Ton\b/i);
    const actual = prodMatch ? parseFloat(prodMatch[1]) : 1.5;
    if (Math.abs(actual - wanted) < 0.15) {
      return { status: 'ideal', message: `Exact ${wanted.toFixed(1)} Ton match for your room` };
    }
    if (actual > wanted) {
      return { status: 'upgrade', message: `${actual.toFixed(1)} Ton cools even faster than required` };
    }
    return { status: 'compact', message: `Note: ${wanted.toFixed(1)} Ton is recommended for your room size` };
  }

  const targetInchMatch = targetLabel.match(/(\d{2})"/);
  if (targetInchMatch) {
    const wantedInches = parseInt(targetInchMatch[1], 10);
    const inchMatches = Array.from(hay.matchAll(/\b(32|40|43|50|55|65|75)\s*(?:"|inch)/gi)).map((m) =>
      parseInt(m[1], 10)
    );
    if (inchMatches.includes(wantedInches)) {
      return { status: 'ideal', message: `Includes ${wantedInches}" screen size ideal for your distance` };
    }
    const maxFound = inchMatches.length ? Math.max(...inchMatches) : 55;
    if (maxFound > wantedInches) {
      return { status: 'upgrade', message: `Larger ${maxFound}" cinema screen available in this series` };
    }
    return { status: 'compact', message: `Select ${wantedInches}"+ variant if placing over 8 ft away` };
  }

  return { status: 'ideal', message: 'Fits standard Pakistani household requirements' };
}

const COMPLEMENTARY_CATEGORY_MAP: Record<string, string[]> = {
  'Air Conditioners': ['Air Purifiers', 'Air Coolers & Water Coolers', 'Small Appliances'],
  'Refrigerators & Deep Freezers': ['Water Dispensers', 'Kitchen Appliances', 'Small Appliances'],
  'LED TVs & Audio': ['Air Purifiers', 'Air Conditioners', 'Mobile Phones & Accessories'],
  'Washers & Dryers': ['Water Geysers & Heaters', 'Small Appliances', 'Refrigerators & Deep Freezers'],
  'Water Geysers & Heaters': ['Washers & Dryers', 'Water Dispensers', 'Kitchen Appliances'],
  'Vehicles / Electric Scooters': ['Mobile Phones & Accessories', 'Air Purifiers', 'Small Appliances'],
};

/**
 * Selects up to 2 genuine in-stock complementary catalog items for a bundle with a transparent 5% package savings.
 */
export function buildApplianceBundle(
  primary: Product,
  catalog: Product[]
): BundleSuggestion | null {
  const preferredCats = COMPLEMENTARY_CATEGORY_MAP[primary.category] || [
    'Kitchen Appliances',
    'Small Appliances',
    'Water Dispensers',
  ];

  const companions: Product[] = [];
  for (const catName of preferredCats) {
    const candidate = catalog.find(
      (p) =>
        p.id !== primary.id &&
        p.category === catName &&
        p.stockStatus === 'In Stock' &&
        !p.callForPrice &&
        p.salePrice > 0 &&
        !companions.some((c) => c.id === p.id)
    );
    if (candidate) {
      companions.push(candidate);
    }
    if (companions.length >= 2) break;
  }

  if (companions.length === 0) return null;

  const items = [primary, ...companions];
  const individualTotal = items.reduce((sum, p) => sum + Math.round(p.salePrice || 0), 0);
  const bundleDiscountPercent = 5;
  const bundleDiscountAmount = Math.round((individualTotal * bundleDiscountPercent) / 100);
  const bundleTotal = Math.max(0, individualTotal - bundleDiscountAmount);

  return {
    items,
    individualTotal,
    bundleDiscountPercent,
    bundleDiscountAmount,
    bundleTotal,
  };
}
