import type { Product } from '../types';

/**
 * Extracts a crisp, store-authentic corner spec label for a product or active variant selection.
 * Examples:
 * - 55" Haier QLED TV -> '55" · QLED'
 * - 32" Dawlance HD LED TV -> '32" · HD LED'
 * - 1.5 Ton Inverter AC -> '1.5 TON · INVERTER'
 * - 8 KG Front Load Washer -> '8 KG · FRONT LOAD'
 * - 30L Electric Water Heater -> '30L · ELECTRIC'
 * - Vivo V60 Lite 5G (12GB/256GB) -> '12GB · 256GB'
 * - Yadea T5 Scooter -> '105 KM · 50 Km/h'
 */
export function extractVariantCornerTag(
  product: Product,
  selectedVariants?: Record<string, string>
): string {
  const activeValues = Object.values(selectedVariants || {}).filter(Boolean);
  const firstVariantVal = activeValues[0] || product.variants[0]?.options[0] || '';
  const combined = `${activeValues.join(' ')} ${product.title} ${product.subcategory}`.trim();
  const specs = product.specifications || {};
  const cat = product.category.toLowerCase();

  // 1. LED TVs & Audio -> Always highlight exact inch size prominently on the corner (e.g. 55" · QLED)
  if (cat.includes('tv') || cat.includes('audio')) {
    const inchMatch =
      activeValues.join(' ').match(/\b(24|32|40|43|50|55|58|65|75|85|98)\s*(?:"|''|inch|inches)?\b/i) ||
      `${product.title} ${specs.ScreenSize || ''}`.match(/\b(24|32|40|43|50|55|58|65|75|85|98)\s*(?:"|''|inch|inches)?\b/i);
    const inches = inchMatch ? `${inchMatch[1]}"` : '';
    const isQled = /qled/i.test(combined);
    const is4k = /4k|uhd/i.test(combined);
    const tech = isQled ? 'QLED' : is4k ? '4K UHD' : /google/i.test(combined) ? 'GOOGLE TV' : 'LED TV';
    if (inches) return `${inches} · ${tech}`;
    return tech;
  }

  // 2. Air Conditioners -> Tonnage + Inverter / Finish
  if (cat.includes('air conditioner')) {
    const tonMatch = `${combined} ${specs.Capacity || ''}`.match(/\b(0\.75|1\.0|1\.5|2\.0|4\.0|1|2)\s*Ton\b/i);
    const ton = tonMatch ? `${tonMatch[1].includes('.') ? tonMatch[1] : `${tonMatch[1]}.0`} TON` : '';
    const colorVariant = selectedVariants?.Color || selectedVariants?.Model || '';
    if (colorVariant && !/PKR/i.test(colorVariant) && colorVariant.length <= 16) {
      return ton ? `${ton} · ${colorVariant.toUpperCase()}` : colorVariant.toUpperCase();
    }
    const mode = /heat\s*&\s*cool/i.test(combined) ? 'HEAT & COOL' : /t3/i.test(combined) ? 'T3 INVERTER' : 'INVERTER';
    return ton ? `${ton} · ${mode}` : mode;
  }

  // 3. Refrigerators & Deep Freezers -> Door / Series / Color variant
  if (cat.includes('refrigerator') || cat.includes('freezer')) {
    const color = selectedVariants?.Color;
    if (color) {
      const cleanColor = color.replace(/\s*\(PKR[^)]+\)/i, '').trim();
      return cleanColor.toUpperCase();
    }
    if (/vertical/i.test(combined)) return 'VERTICAL FREEZER';
    if (/single\s*door/i.test(combined)) return 'SINGLE DOOR';
    if (/side-by-side/i.test(combined)) return 'SIDE-BY-SIDE';
    if (/deep\s*freezer/i.test(combined)) return 'DEEP FREEZER';
    return /inverter/i.test(combined) ? 'DOUBLE DOOR · INV' : 'DOUBLE DOOR';
  }

  // 4. Washers & Dryers -> KG Capacity + Load Type
  if (cat.includes('washer') || cat.includes('dryer')) {
    const kgMatch = `${activeValues.join(' ')} ${product.title} ${specs.Capacity || ''}`.match(
      /\b(\d+(?:\.\d+)?)\s*KG\b/i
    );
    const kg = kgMatch ? `${kgMatch[1]} KG` : '';
    const kind = /front\s*load/i.test(combined)
      ? 'FRONT LOAD'
      : /top\s*load/i.test(combined)
      ? 'TOP LOAD'
      : /twin\s*tub/i.test(combined)
      ? 'TWIN TUB'
      : /spinner/i.test(combined)
      ? 'SPINNER'
      : 'WASHER';
    return kg ? `${kg} · ${kind}` : kind;
  }

  // 5. Water Geysers & Heaters -> Liters / Gallons + Type
  if (cat.includes('geyser') || cat.includes('heater')) {
    const capMatch = `${product.title} ${specs.Tank || ''} ${specs.FlowRate || ''} ${specs.Capacity || ''}`.match(
      /\b(\d+\s*(?:L|Liters|Gallons|Gal))\b/i
    );
    const cap = capMatch
      ? capMatch[1].replace(/Liters/i, 'L').replace(/Gallons/i, 'GAL').replace(/\s+/g, '').toUpperCase()
      : '';
    const kind = /twin/i.test(combined) ? 'ELEC + GAS' : /gas/i.test(combined) ? 'INSTANT GAS' : 'FAST ELEC';
    return cap ? `${cap} · ${kind}` : kind;
  }

  // 6. Air Coolers & Water Coolers -> Tank Liters + AC/DC
  if (cat.includes('cooler')) {
    const lMatch = `${activeValues.join(' ')} ${product.title} ${specs.Tank || ''}`.match(/\b(\d+)\s*L\b/i);
    const liters = lMatch ? `${lMatch[1]}L` : '';
    const kind = /ac\/dc/i.test(combined) ? 'AC/DC SOLAR' : /ice/i.test(combined) ? 'ICE BOX' : 'COOLER';
    return liters ? `${liters} · ${kind}` : kind;
  }

  // 7. Water Dispensers -> Taps count
  if (cat.includes('dispenser')) {
    const tapMatch = `${product.title} ${specs.Taps || ''}`.match(/\b(2|3)\s*Taps?\b/i);
    const taps = tapMatch ? `${tapMatch[1]} TAPS` : 'DISPENSER';
    return /fridge/i.test(combined) ? `${taps} · FRIDGE` : `${taps} · HOT/COLD`;
  }

  // 8. Air Purifiers
  if (cat.includes('purifier')) {
    return 'HEPA H13 · PM2.5';
  }

  // 9. Mobile Phones -> RAM / Storage + Network
  if (cat.includes('mobile') || cat.includes('phone')) {
    const ramStorage = activeValues
      .join(' ')
      .replace(/\s*\(PKR[^)]+\)/i, '')
      .match(/\b(\d+GB\s*\/\s*\d+GB)\b/i);
    if (ramStorage) {
      return ramStorage[1].replace(/\s*\/\s*/, ' · ').toUpperCase();
    }
    const ram = specs.RAM ? specs.RAM.replace(/\s+/g, '') : '';
    const storage = specs.Storage ? specs.Storage.replace(/\s+/g, '') : '';
    if (ram && storage) return `${ram} · ${storage}`;
    if (firstVariantVal && !/Official/i.test(firstVariantVal)) {
      return firstVariantVal.replace(/\s*\(PKR[^)]+\)/i, '').toUpperCase();
    }
    return 'PTA APPROVED';
  }

  // 10. Vehicles / Electric Scooters -> Range / Speed
  if (cat.includes('scooter') || cat.includes('vehicle')) {
    const rangeMatch = `${product.title} ${specs.Range || ''}`.match(/\b(\d+\+?)\s*KM\b/i);
    const speedMatch = `${product.title} ${specs.TopSpeed || ''}`.match(/\b(\d+)\s*Km\/h\b/i);
    if (rangeMatch && speedMatch) return `${rangeMatch[1]} KM · ${speedMatch[1]} Km/h`;
    if (speedMatch) return `${speedMatch[1]} KM/H · EV`;
    return 'ELECTRIC EV';
  }

  // 11. Kitchen & Small Appliances
  const literMatch = product.title.match(/\b(\d+\s*L)\b/i);
  if (literMatch) return `${literMatch[1].toUpperCase()} · ${product.brand.toUpperCase()}`;
  if (specs.Power) {
    const wattMatch = specs.Power.match(/\b(\d+W)\b/i);
    if (wattMatch) return wattMatch[1].toUpperCase();
  }

  if (firstVariantVal && !/Official/i.test(firstVariantVal)) {
    return firstVariantVal.replace(/\s*\(PKR[^)]+\)/i, '').slice(0, 20).toUpperCase();
  }

  return product.subcategory.toUpperCase();
}

/**
 * Resolves the best variant-matched image URL for a product given its active variant selections.
 */
export function resolveVariantImage(
  product: Product,
  selectedVariants?: Record<string, string>
): string {
  const map = product.variantImages || {};
  if (selectedVariants) {
    for (const [label, opt] of Object.entries(selectedVariants)) {
      if (map[opt]) return map[opt];
      const key = `${label}:${opt}`;
      if (map[key]) return map[key];
    }
  }
  for (const v of product.variants) {
    const firstOpt = v.options[0];
    if (firstOpt && map[firstOpt]) return map[firstOpt];
  }
  return product.images[0] || '';
}
