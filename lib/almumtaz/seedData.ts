import type { Brand, Branch, Category, FeedbackEntry, Product, SiteSettings } from './types';

export function normalizePakistanPhone(raw: string): string {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('923') && digits.length >= 12) return digits.slice(0, 12);
  if (digits.startsWith('00923') && digits.length >= 14) return digits.slice(2, 14);
  if (digits.startsWith('03') && digits.length >= 11) return `92${digits.slice(1, 11)}`;
  if (digits.startsWith('3') && digits.length === 10) return `92${digits}`;
  return digits;
}

export function slugify(input: string): string {
  return String(input || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export const CATEGORY_DEFAULT_IMAGES: Record<string, string> = {
  'Air Conditioners': '/almumtaz-assets/images/ac_inverter_unit_1795865352192.jpg',
  'Refrigerators & Deep Freezers': '/almumtaz-assets/images/refrigerator_glass_door_1795865353687.jpg',
  'LED TVs & Audio': '/almumtaz-assets/images/qled_smart_tv_1795865354850.jpg',
  'Washers & Dryers': '/almumtaz-assets/images/front_load_washer_1795865355700.jpg',
  'Kitchen Appliances': '/almumtaz-assets/images/kitchen_microwave_oven_1795868487107.jpg',
  'Water Geysers & Heaters': '/almumtaz-assets/images/electric_water_geyser_1795865357568.jpg',
  'Air Coolers & Water Coolers': '/almumtaz-assets/images/room_air_cooler_1795868488766.jpg',
  'Water Dispensers': '/almumtaz-assets/images/water_dispenser_unit_1795868489766.jpg',
  'Air Purifiers': '/almumtaz-assets/images/hepa_air_purifier_1795868490690.jpg',
  'Small Appliances': '/almumtaz-assets/images/small_kitchen_appliances_1795868491368.jpg',
  'Mobile Phones & Accessories': '/almumtaz-assets/images/flagship_smartphone_pro_1795868492287.jpg',
  'Vehicles / Electric Scooters': '/almumtaz-assets/images/electric_scooter_ev_1795865356550.jpg',
};

function makeProduct(
  index: number,
  title: string,
  category: string,
  subcategory: string,
  brand: string,
  salePrice: number,
  opts: {
    regularPrice?: number;
    variants?: Array<{ label: string; options: string[] }>;
    specs?: Record<string, string>;
    badges?: string[];
    featuredRow?: string;
    priceRangeText?: string;
    rating?: number;
    images?: string[];
    variantImages?: Record<string, string>;
  } = {}
): Product {
  const regularPrice = opts.regularPrice && opts.regularPrice > salePrice ? opts.regularPrice : salePrice;
  const discountPercent =
    regularPrice > salePrice ? Math.round(((regularPrice - salePrice) / regularPrice) * 100) : 0;
  const skuPrefix = brand.slice(0, 3).toUpperCase();
  const sku = `ALM-${skuPrefix}-${String(1000 + index)}`;
  const defaultPhoto = CATEGORY_DEFAULT_IMAGES[category];
  const resolvedImages = opts.images && opts.images.length > 0 ? opts.images : defaultPhoto ? [defaultPhoto] : [];

  const defaultSpecs: Record<string, string> = {
    Brand: brand,
    Category: category,
    Type: subcategory,
    Warranty: 'Official Brand Warranty (Pakistan)',
    Delivery: 'Nationwide & 50+ Showrooms Pickup',
    Installments: 'Available (Min. 25% Down Payment)',
    ...opts.specs,
  };

  return {
    id: `prod-${index}`,
    sku,
    title,
    slug: slugify(`${title}-${index}`),
    category,
    subcategory,
    brand,
    regularPrice,
    salePrice,
    discountPercent,
    callForPrice: false,
    stockStatus: 'In Stock',
    variants: opts.variants || [{ label: 'Edition', options: ['Official Brand Sealed'] }],
    specifications: defaultSpecs,
    images: resolvedImages,
    variantImages: opts.variantImages,
    videoUrl: '',
    rating: opts.rating ?? 4.8,
    badges: opts.badges || (discountPercent >= 15 ? ['11.11 Sale'] : []),
    installmentEligible: true,
    featuredRow: opts.featuredRow,
    priceRangeText: opts.priceRangeText,
  };
}

export const SEED_CATEGORIES: Category[] = [
  {
    id: 'cat-ac',
    name: 'Air Conditioners',
    slug: 'air-conditioners',
    icon: 'Wind',
    promoBadge: 'Hot',
    subcategories: ['Wall Mounted Split ACs', 'T3 Inverter ACs', 'Heat & Cool ACs', 'Floor Standing Cabinets'],
    brands: ['Gree', 'Dawlance', 'Haier', 'Hisense', 'Kenwood', 'TCL', 'AUX', 'Orient', 'Ecostar'],
    displayCount: 130,
    sortOrder: 1,
  },
  {
    id: 'cat-fridge',
    name: 'Refrigerators & Deep Freezers',
    slug: 'refrigerators-deep-freezers',
    icon: 'Snowflake',
    promoBadge: '',
    subcategories: [
      'Top Mount Double Door',
      'Single Door Fridge',
      'Side-by-Side',
      'Single Door Deep Freezer',
      'Double Door Deep Freezer',
      'Upright Vertical Freezer',
    ],
    brands: ['Dawlance', 'Haier', 'PEL', 'Orient'],
    displayCount: 283,
    sortOrder: 2,
  },
  {
    id: 'cat-tv',
    name: 'LED TVs & Audio',
    slug: 'led-tvs-audio',
    icon: 'Tv',
    promoBadge: 'Hot',
    subcategories: ['Smart LED TV', 'Smart 4K UHD LED', 'Google TV', 'Android LED TV', 'QLED TV', 'Simple LED TV'],
    brands: ['TCL', 'Haier', 'Hisense', 'Nobel', 'Dawlance', 'Octa', 'Ecostar'],
    displayCount: 174,
    sortOrder: 3,
  },
  {
    id: 'cat-washer',
    name: 'Washers & Dryers',
    slug: 'washers-dryers',
    icon: 'Waves',
    promoBadge: 'Hot',
    subcategories: [
      'Automatic Front Load',
      'Automatic Top Load',
      'Single Tub Washer',
      'Twin Tub Washing Machine',
      'Spinner Dryer',
    ],
    brands: ['Dawlance', 'Haier', 'GFC'],
    displayCount: 81,
    sortOrder: 4,
  },
  {
    id: 'cat-kitchen',
    name: 'Kitchen Appliances',
    slug: 'kitchen-appliances',
    icon: 'Flame',
    promoBadge: '',
    subcategories: [
      'Kitchen Hood',
      'Kitchen Hob',
      'Air Fryers',
      'Dish Washers',
      'Hot Plate',
      'Electric Oven',
      'Built-in Oven',
      'Microwave Oven',
      'Oven Toaster',
      'Induction Cooker',
    ],
    brands: ['Dawlance', 'Haier', 'Westpoint', 'Ecostar', 'Orient', 'Super Asia', 'Anex'],
    displayCount: 109,
    sortOrder: 5,
  },
  {
    id: 'cat-geyser',
    name: 'Water Geysers & Heaters',
    slug: 'water-geysers-heaters',
    icon: 'Droplets',
    promoBadge: '',
    subcategories: ['Fast Electric Water Heater', 'Instant Gas Water Heater', 'Twin Electric & Gas Water Heater'],
    brands: ['Canon', 'Octa', 'Boss', 'Cherry', 'Super Asia'],
    displayCount: 43,
    sortOrder: 6,
  },
  {
    id: 'cat-cooler',
    name: 'Air Coolers & Water Coolers',
    slug: 'air-coolers-water-coolers',
    icon: 'Fan',
    promoBadge: 'Top Seller',
    subcategories: ['AC/DC Inverter Room Air Coolers', 'Ice Box Room Coolers', 'Water Coolers'],
    brands: ['Octa', 'Dawlance', 'Boss', 'GFC', 'Rays', 'Toyo', 'Nasgas', 'Super Asia', 'Royal'],
    displayCount: 18,
    sortOrder: 7,
  },
  {
    id: 'cat-dispenser',
    name: 'Water Dispensers',
    slug: 'water-dispensers',
    icon: 'GlassWater',
    promoBadge: 'Hot',
    subcategories: ['3 Taps with Fridge', '2 Taps Hot & Cold', 'Glass Door Dispensers'],
    brands: ['Dawlance', 'Orient'],
    displayCount: 11,
    sortOrder: 8,
  },
  {
    id: 'cat-purifier',
    name: 'Air Purifiers',
    slug: 'air-purifiers',
    icon: 'Sparkles',
    promoBadge: '',
    subcategories: ['HEPA Room Air Purifiers'],
    brands: ['GFC', 'Royal', 'Super Asia'],
    displayCount: 9,
    sortOrder: 9,
  },
  {
    id: 'cat-small',
    name: 'Small Appliances',
    slug: 'small-appliances',
    icon: 'Zap',
    promoBadge: '',
    subcategories: [
      'Electric Kettle',
      'Blender Juicer Grinder',
      'Hand Blender',
      'Ceramic Cooker',
      'Food Processor',
      'Kitchen Robot',
      'Meat Mincer',
      'Choppers',
      'Dry & Steam Irons',
      'Sandwich Maker',
      'Toaster',
      'Hair Dryer',
      'Hair Straightener',
      'Hair Trimmer',
      'Garment Steamer',
      'Vacuum Cleaner',
    ],
    brands: ['Dawlance', 'Haier', 'Westpoint', 'Anex', 'Kenwood', 'TCL'],
    displayCount: 68,
    sortOrder: 10,
  },
  {
    id: 'cat-mobile',
    name: 'Mobile Phones & Accessories',
    slug: 'mobile-phones-accessories',
    icon: 'Smartphone',
    promoBadge: 'Hot',
    subcategories: ['Android Smartphones', '5G Smartphones', 'Accessories'],
    brands: ['Xiaomi', 'Vivo', 'Tecno', 'Sparx'],
    displayCount: 31,
    sortOrder: 11,
  },
  {
    id: 'cat-scooters',
    name: 'Vehicles / Electric Scooters',
    slug: 'vehicles-electric-scooters',
    icon: 'Bike',
    promoBadge: 'New',
    subcategories: ['Electric Scooters', 'E-Bikes'],
    brands: ['Yadea', 'United'],
    displayCount: 7,
    sortOrder: 12,
  },
];

export const SEED_BRANDS: Brand[] = [
  'Dawlance',
  'Haier',
  'Gree',
  'TCL',
  'AUX',
  'Orient',
  'PEL',
  'Hisense',
  'Kenwood',
  'Ecostar',
  'Samsung',
  'LG',
  'Sony',
  'Midea',
  'Changhong Ruba',
  'Canon',
  'Super Asia',
  'Boss',
  'GFC',
  'Royal',
  'Anex',
  'Westpoint',
  'Cherry',
  'Rays',
  'Toyo',
  'Nasgas',
  'Xiaomi',
  'Vivo',
  'Tecno',
  'Sparx',
  'Yadea',
  'United',
  'Honda',
  'Octa',
  'Nobel',
].map((name, i) => ({
  id: `brand-${i + 1}`,
  name,
  slug: slugify(name),
  featured: i < 16,
}));

export const SEED_PRODUCTS: Product[] = [
  // AIR CONDITIONERS (1-16)
  makeProduct(1, 'Haier HSU-18HFCS Triple Inverter 1.5 Ton AC', 'Air Conditioners', 'Heat & Cool ACs', 'Haier', 140000, {
    regularPrice: 157999,
    badges: ['Top Seller', 'Hot'],
    featuredRow: 'Top Sellers',
    specs: { Capacity: '1.5 Ton', Compressor: 'Triple Inverter DC', Mode: 'Heat & Cool', Copper: '100% Pure Copper', PowerSaving: 'Up to 65%' },
  }),
  makeProduct(2, 'Dawlance Cruise Plus 30 1.5 Ton Inverter AC', 'Air Conditioners', 'T3 Inverter ACs', 'Dawlance', 104900, {
    regularPrice: 135300,
    badges: ['11.11 Sale', 'Hot'],
    featuredRow: 'Top Sellers',
    specs: { Capacity: '1.5 Ton', Compressor: 'T3 Inverter', Voltage: 'Low Voltage Startup 150V', Warranty: '12 Years Compressor' },
  }),
  makeProduct(3, 'Haier HSU-18HFPCA 1.5 Ton Inverter AC', 'Air Conditioners', 'Wall Mounted Split ACs', 'Haier', 150000, {
    regularPrice: 161000,
    variants: [{ label: 'Color', options: ['Black', 'Golden'] }],
    images: ['/almumtaz-assets/images/ac_mirror_black_inverter_1796014791973.jpg'],
    variantImages: {
      Black: '/almumtaz-assets/images/ac_mirror_black_inverter_1796014791973.jpg',
      Golden: '/almumtaz-assets/images/ac_inverter_unit_1795865352192.jpg',
    },
    badges: ['Hot'],
    specs: { Capacity: '1.5 Ton', Finish: 'Luxury Mirror Panel', Airflow: '4-Way Air Swing' },
  }),
  makeProduct(4, 'Haier 19HFCS 1.5 Ton Inverter AC', 'Air Conditioners', 'Heat & Cool ACs', 'Haier', 131000, {
    regularPrice: 155000,
    badges: ['11.11 Sale'],
    specs: { Capacity: '1.5 Ton', Feature: 'Self-Clean Technology', Mode: 'Heat & Cool' },
  }),
  makeProduct(5, 'AUX AXW-12PW Q-Smart 1.0 Ton Split AC Premium White', 'Air Conditioners', 'Wall Mounted Split ACs', 'AUX', 116999, {
    regularPrice: 137500,
    badges: ['11.11 Sale'],
    specs: { Capacity: '1.0 Ton', Color: 'Premium White', SmartControl: 'Wi-Fi Ready' },
  }),
  makeProduct(6, 'AUX AXW-12PG 1.0 Ton Split AC', 'Air Conditioners', 'Wall Mounted Split ACs', 'AUX', 119999, {
    regularPrice: 139900,
    specs: { Capacity: '1.0 Ton', Color: 'Pearl Grey', Refrigerant: 'R32 Eco' },
  }),
  makeProduct(7, 'AUX AXW-18PG 1.5 Ton Split AC', 'Air Conditioners', 'Wall Mounted Split ACs', 'AUX', 175000, {
    variants: [{ label: 'Model', options: ['AXW-18PG (PKR 175,000)', 'AXW-18PW Q-Smart (PKR 184,499)'] }],
    specs: { Capacity: '1.5 Ton', Cooling: 'Rapid Turbo Cooling', Refrigerant: 'R32 Eco' },
  }),
  makeProduct(8, 'Dawlance Magna Inv 30 1.5 Ton Inverter Split AC', 'Air Conditioners', 'T3 Inverter ACs', 'Dawlance', 155000, {
    regularPrice: 195999,
    badges: ['11.11 Sale', 'Top Seller'],
    featuredRow: 'Air Conditioners',
    specs: { Capacity: '1.5 Ton', Compressor: 'T3 Heavy Duty', GoldFin: 'Anti-Rust Condenser' },
  }),
  makeProduct(9, 'Dawlance Aura X 1.5 Ton Inverter Split AC', 'Air Conditioners', 'Heat & Cool ACs', 'Dawlance', 155000, {
    regularPrice: 180000,
    badges: ['Hot'],
    specs: { Capacity: '1.5 Ton', Mode: 'Heat & Cool', AutoClean: 'Yes' },
  }),
  makeProduct(10, 'Dawlance Chillex Inverter 30 1.5 Ton Split AC', 'Air Conditioners', 'Wall Mounted Split ACs', 'Dawlance', 125000, {
    specs: { Capacity: '1.5 Ton', Cooling: 'Instant Chill', Warranty: '12 Years Compressor' },
  }),
  makeProduct(11, 'Dawlance Chrome 1.5 Ton Inverter Split AC (Copper)', 'Air Conditioners', 'T3 Inverter ACs', 'Dawlance', 145000, {
    regularPrice: 165999,
    images: ['/almumtaz-assets/images/ac_mirror_black_inverter_1796014791973.jpg'],
    specs: { Capacity: '1.5 Ton', Piping: '100% Pure Copper', Efficiency: 'Up to 60% Energy Saving' },
  }),
  makeProduct(12, 'Dawlance Econo+ X 1.5 Ton Inverter AC', 'Air Conditioners', 'Wall Mounted Split ACs', 'Dawlance', 150000, {
    regularPrice: 174999,
    specs: { Capacity: '1.5 Ton', Mode: 'Eco Power Save', Warranty: '12 Years Compressor' },
  }),
  makeProduct(13, 'Dawlance Elegance X 1.5 Ton Inverter AC', 'Air Conditioners', 'Heat & Cool ACs', 'Dawlance', 160000, {
    images: ['/almumtaz-assets/images/ac_mirror_black_inverter_1796014791973.jpg'],
    specs: { Capacity: '1.5 Ton', Finish: 'Elegant Glossy Panel', Mode: 'Heat & Cool' },
  }),
  makeProduct(14, 'TCL 18SVN-AI-CO-31G Inverter AC', 'Air Conditioners', 'T3 Inverter ACs', 'TCL', 125900, {
    regularPrice: 131900,
    images: ['/almumtaz-assets/images/ac_mirror_black_inverter_1796014791973.jpg'],
    badges: ['New'],
    specs: { Capacity: '1.5 Ton', AIControl: 'AI Smart Inverter', Color: 'Graphite' },
  }),
  makeProduct(15, 'TCL 18SVN-EX-31W Inverter AC', 'Air Conditioners', 'Wall Mounted Split ACs', 'TCL', 106900, {
    regularPrice: 134900,
    badges: ['11.11 Sale'],
    featuredRow: 'Air Conditioners',
    specs: { Capacity: '1.5 Ton', Color: 'Classic White', PowerSaving: 'Up to 60%' },
  }),
  makeProduct(16, 'Orient FA 18X Snow White 1.5 Ton Inverter AC', 'Air Conditioners', 'Heat & Cool ACs', 'Orient', 149900, {
    specs: { Capacity: '1.5 Ton', Color: 'Snow White', Tech: 'eComfort DC Inverter' },
  }),

  // REFRIGERATORS & DEEP FREEZERS (17-27)
  makeProduct(17, 'Dawlance 1035WB Glass Door Inverter Vertical Freezer', 'Refrigerators & Deep Freezers', 'Upright Vertical Freezer', 'Dawlance', 113800, {
    regularPrice: 119600,
    variants: [{ label: 'Color', options: ['Luxe Brown (PKR 113,800)', 'Cloud White (PKR 119,600)'] }],
    images: ['/almumtaz-assets/images/fridge_vertical_freezer_1796014793438.jpg'],
    variantImages: {
      'Luxe Brown (PKR 113,800)': '/almumtaz-assets/images/refrigerator_glass_door_1795865353687.jpg',
      'Cloud White (PKR 119,600)': '/almumtaz-assets/images/fridge_vertical_freezer_1796014793438.jpg',
    },
    badges: ['Top Seller'],
    featuredRow: 'Refrigerators & Freezers',
    specs: { Type: 'Vertical Upright Freezer', Door: 'Tempered Glass', Technology: 'Inverter 55% Energy Saving' },
  }),
  makeProduct(18, 'Dawlance 9101 Single Door Refrigerator Silver', 'Refrigerators & Deep Freezers', 'Single Door Fridge', 'Dawlance', 43000, {
    regularPrice: 46700,
    images: ['/almumtaz-assets/images/fridge_vertical_freezer_1796014793438.jpg'],
    specs: { Type: 'Single Door Compact', Color: 'Silver', Warranty: '12 Years Compressor' },
  }),
  makeProduct(19, 'Dawlance 9106 SD R Bedroom Refrigerator', 'Refrigerators & Deep Freezers', 'Single Door Fridge', 'Dawlance', 51600, {
    variants: [{ label: 'Model', options: ['9106 SD R Bedroom (PKR 51,600)', '9122 FP Opal Green (PKR 73,900)'] }],
    specs: { Type: 'Bedroom / Studio Fridge', Cooling: 'Direct Cool', Noise: 'Whisper Quiet' },
  }),
  makeProduct(20, 'Dawlance 9140WB Avante Double Door Refrigerator', 'Refrigerators & Deep Freezers', 'Top Mount Double Door', 'Dawlance', 79000, {
    variants: [{ label: 'Color', options: ['Pearl Burgundy', 'Pearl Red'] }],
    badges: ['Hot'],
    specs: { Series: 'Avante Glass Door', Capacity: 'Medium Family', Tech: 'NatureLock Freshness' },
  }),
  makeProduct(21, 'Dawlance 9140WB Chrome Double Door Refrigerator', 'Refrigerators & Deep Freezers', 'Top Mount Double Door', 'Dawlance', 64900, {
    variants: [{ label: 'Color', options: ['Hairline Black', 'Hairline Gold'] }],
    images: ['/almumtaz-assets/images/fridge_vertical_freezer_1796014793438.jpg'],
    specs: { Series: 'Chrome Metallic', Cooling: '5-Way Evaporator', Warranty: '12 Years Compressor' },
  }),
  makeProduct(22, 'Dawlance 9149WB Chrome Pro Double Door Refrigerator', 'Refrigerators & Deep Freezers', 'Top Mount Double Door', 'Dawlance', 72499, {
    regularPrice: 81999,
    images: ['/almumtaz-assets/images/fridge_vertical_freezer_1796014793438.jpg'],
    badges: ['11.11 Sale'],
    specs: { Series: 'Chrome Pro', Voltage: 'Low Voltage 135V', Shelves: 'Toughened Glass' },
  }),
  makeProduct(23, 'Dawlance 9150 GD Inverter Refrigerator', 'Refrigerators & Deep Freezers', 'Top Mount Double Door', 'Dawlance', 78499, {
    regularPrice: 90100,
    badges: ['11.11 Sale'],
    featuredRow: 'Refrigerators & Freezers',
    specs: { Door: 'Glass Door', Compressor: 'Inverter', EnergySaving: 'Up to 55%' },
  }),
  makeProduct(24, 'Dawlance 9160 Avante Plus Double Door Refrigerator', 'Refrigerators & Deep Freezers', 'Top Mount Double Door', 'Dawlance', 86999, {
    regularPrice: 103300,
    variants: [{ label: 'Color', options: ['Emerald Green', 'Royal Purple', 'Ruby Red'] }],
    badges: ['11.11 Sale', 'Top Seller'],
    featuredRow: 'Top Sellers',
    specs: { Series: 'Avante Plus', Freshness: 'Vitamin Fresh Tech', Door: 'Curved Glass' },
  }),
  makeProduct(25, 'Dawlance 9173 WB Avante Plus GD INV Refrigerator', 'Refrigerators & Deep Freezers', 'Top Mount Double Door', 'Dawlance', 96000, {
    regularPrice: 105000,
    specs: { Series: 'Avante Plus Inverter', Capacity: 'Large Family', Inverter: 'Yes' },
  }),
  makeProduct(26, 'Dawlance 9191WB Avante+ Double Door Refrigerator', 'Refrigerators & Deep Freezers', 'Top Mount Double Door', 'Dawlance', 114000, {
    regularPrice: 126000,
    featuredRow: 'Refrigerators & Freezers',
    specs: { Series: 'Avante+ Wide Body', Capacity: 'Extra Large', Cooling: 'Hybrid Cooling' },
  }),
  makeProduct(27, 'Dawlance 9193 Inverter Chrome Plus Refrigerator', 'Refrigerators & Deep Freezers', 'Top Mount Double Door', 'Dawlance', 123000, {
    images: ['/almumtaz-assets/images/fridge_vertical_freezer_1796014793438.jpg'],
    specs: { Series: 'Chrome Plus Inverter', Capacity: 'Family XL', Warranty: '12 Years Compressor' },
  }),

  // LED TVs & AUDIO (28-37)
  makeProduct(28, 'Dawlance 32" E3A HD Spectrum Series LED TV', 'LED TVs & Audio', 'Simple LED TV', 'Dawlance', 33000, {
    regularPrice: 43500,
    badges: ['11.11 Sale'],
    specs: { ScreenSize: '32 Inch', Resolution: 'HD Ready', Audio: 'Surround Sound' },
  }),
  makeProduct(29, 'Dawlance 43" G3A Canvas Series 4K UHD Android TV', 'LED TVs & Audio', 'Android LED TV', 'Dawlance', 110000, {
    regularPrice: 137000,
    badges: ['11.11 Sale'],
    specs: { ScreenSize: '43 Inch', Resolution: '4K Ultra HD', OS: 'Official Android TV' },
  }),
  makeProduct(30, 'Haier H32K85GX 32" Bezel-Less Google TV', 'LED TVs & Audio', 'Google TV', 'Haier', 44900, {
    regularPrice: 58200,
    badges: ['11.11 Sale', 'Hot'],
    featuredRow: 'LED TVs',
    specs: { ScreenSize: '32 Inch', Design: 'Metal Bezel-Less', OS: 'Google TV + Voice Remote' },
  }),
  makeProduct(31, 'Haier H32S80EFX 32" 4K QLED Google TV (Dolby Audio)', 'LED TVs & Audio', 'QLED TV', 'Haier', 46000, {
    regularPrice: 49000,
    badges: ['Hot'],
    specs: { ScreenSize: '32 Inch', Panel: 'Quantum Dot QLED', Audio: 'Dolby Audio' },
  }),
  makeProduct(32, 'Haier 40S80GFX 40" FHD QLED Google TV', 'LED TVs & Audio', 'QLED TV', 'Haier', 63900, {
    regularPrice: 72900,
    specs: { ScreenSize: '40 Inch', Panel: 'QLED Full HD', OS: 'Google TV' },
  }),
  makeProduct(33, 'Haier 43S800UX 43" 4K Google QLED TV', 'LED TVs & Audio', 'QLED TV', 'Haier', 109900, {
    featuredRow: 'LED TVs',
    specs: { ScreenSize: '43 Inch', Resolution: '4K QLED HDR10', OS: 'Google TV' },
  }),
  makeProduct(34, 'Haier 50K800UX 50" UHD 4K Android LED TV', 'LED TVs & Audio', 'Smart 4K UHD LED', 'Haier', 123900, {
    images: ['/almumtaz-assets/images/tv_cinema_qled_large_1796014792348.jpg'],
    specs: { ScreenSize: '50 Inch', Resolution: '4K UHD', OS: 'Android TV' },
  }),
  makeProduct(35, 'Haier 55" H55S80EUX 4K QLED Google TV', 'LED TVs & Audio', 'QLED TV', 'Haier', 127000, {
    images: ['/almumtaz-assets/images/tv_cinema_qled_large_1796014792348.jpg'],
    badges: ['Top Seller'],
    featuredRow: 'Top Sellers',
    specs: { ScreenSize: '55 Inch', Panel: '4K QLED Dolby Vision', Audio: 'Dolby Atmos' },
  }),
  makeProduct(36, 'Haier 65S80EUX 65" Smart 4K QLED Google TV', 'LED TVs & Audio', 'QLED TV', 'Haier', 189900, {
    regularPrice: 225000,
    images: ['/almumtaz-assets/images/tv_cinema_qled_large_1796014792348.jpg'],
    badges: ['11.11 Sale', 'Hot'],
    featuredRow: 'LED TVs',
    specs: { ScreenSize: '65 Inch', Panel: '4K QLED MEMC', Audio: 'Dolby Atmos + DBX-TV' },
  }),
  makeProduct(37, 'Haier 75S80GUX 75" QLED 4K Google TV', 'LED TVs & Audio', 'QLED TV', 'Haier', 271000, {
    variants: [{ label: 'Model', options: ['Haier 75" QLED (PKR 271,000)', 'TCL 50P635 4K HDR Google TV (PKR 129,899)'] }],
    images: ['/almumtaz-assets/images/tv_cinema_qled_large_1796014792348.jpg'],
    variantImages: {
      'Haier 75" QLED (PKR 271,000)': '/almumtaz-assets/images/tv_cinema_qled_large_1796014792348.jpg',
      'TCL 50P635 4K HDR Google TV (PKR 129,899)': '/almumtaz-assets/images/qled_smart_tv_1795865354850.jpg',
    },
    badges: ['New'],
    specs: { ScreenSize: '75 Inch', Resolution: '4K QLED Cinema Display', OS: 'Hands-Free Google TV' },
  }),

  // WASHERS & DRYERS (38-45)
  makeProduct(38, 'Dawlance DS 6000 Spinner Dryer', 'Washers & Dryers', 'Spinner Dryer', 'Dawlance', 18500, {
    variants: [{ label: 'Capacity', options: ['DS 6000 (PKR 18,500)', 'DS 9000 (PKR 25,500)'] }],
    images: ['/almumtaz-assets/images/washer_top_load_auto_1796014793378.jpg'],
    specs: { Type: 'Heavy Duty Spinner Dryer', Body: 'Rust-Free Plastic', Motor: 'Copper Winding' },
  }),
  makeProduct(39, 'Dawlance DW 9100 Single Tub Washer (12 KG)', 'Washers & Dryers', 'Single Tub Washer', 'Dawlance', 30000, {
    variants: [{ label: 'Model', options: ['DW 9100 Single Tub 12KG (PKR 30,000)', 'DW 7500 Twin Tub 10.5KG (PKR 43,000)'] }],
    images: ['/almumtaz-assets/images/washer_top_load_auto_1796014793378.jpg'],
    specs: { Capacity: '12 KG', WashAction: 'Deep Waterfall', Body: 'Shockproof' },
  }),
  makeProduct(40, 'Dawlance DW 10500 Twin Tub Washing Machine (12 KG)', 'Washers & Dryers', 'Twin Tub Washing Machine', 'Dawlance', 49500, {
    images: ['/almumtaz-assets/images/washer_top_load_auto_1796014793378.jpg'],
    featuredRow: 'Washers & Dryers',
    specs: { Capacity: '12 KG', Tubs: 'Dual Wash + Spin', Warranty: '10 Years Motor' },
  }),
  makeProduct(41, 'Dawlance DWT 1470 PL e-care Top Load Automatic Washer (14 KG)', 'Washers & Dryers', 'Automatic Top Load', 'Dawlance', 107000, {
    images: ['/almumtaz-assets/images/washer_top_load_auto_1796014793378.jpg'],
    badges: ['Top Seller'],
    featuredRow: 'Washers & Dryers',
    specs: { Capacity: '14 KG', LoadType: 'Fully Automatic Top Load', Tech: 'Extreme Plus Wash' },
  }),
  makeProduct(42, 'Dawlance DWF 7120 W 7KG Inverter Front Load Washer', 'Washers & Dryers', 'Automatic Front Load', 'Dawlance', 155000, {
    specs: { Capacity: '7 KG', Motor: 'ProSmart Inverter', Programs: '15 Wash Programs' },
  }),
  makeProduct(43, 'Dawlance DWF 8200 X 8KG Inverter Front Load Washer', 'Washers & Dryers', 'Automatic Front Load', 'Dawlance', 175000, {
    regularPrice: 203000,
    badges: ['11.11 Sale', 'Hot'],
    featuredRow: 'Washers & Dryers',
    specs: { Capacity: '8 KG', Motor: 'Inverter Direct Drive', Steam: 'SteamCure Hygiene' },
  }),
  makeProduct(44, 'Haier 10.5KG Automatic Top Load Washer HWM 110-688 S8', 'Washers & Dryers', 'Automatic Top Load', 'Haier', 73000, {
    images: ['/almumtaz-assets/images/washer_top_load_auto_1796014793378.jpg'],
    specs: { Capacity: '10.5 KG', Drum: 'Pillow Stainless Steel', Warranty: '10 Years Motor' },
  }),
  makeProduct(45, 'Haier 10.5KG Front Load Washer HW105-B14959S8U1', 'Washers & Dryers', 'Automatic Front Load', 'Haier', 195000, {
    badges: ['New'],
    specs: { Capacity: '10.5 KG', Motor: 'Direct Motion Inverter', Connectivity: 'Smart Dual Spray' },
  }),

  // WATER GEYSERS, COOLERS, DISPENSERS, KITCHEN & SMALL APPLIANCES (46-56)
  makeProduct(46, 'Canon FEWH-15 LCF Instant Electric Water Heater (15L)', 'Water Geysers & Heaters', 'Fast Electric Water Heater', 'Canon', 25100, {
    regularPrice: 29000,
    featuredRow: 'Water Geysers',
    specs: { Tank: '15 Liters', Power: 'Fast Electric Heating', Safety: 'ELCB Anti-Shock' },
  }),
  makeProduct(47, 'Canon FEWH-30 LCM Fast Electric Water Heater (30L)', 'Water Geysers & Heaters', 'Fast Electric Water Heater', 'Canon', 33200, {
    regularPrice: 37900,
    featuredRow: 'Water Geysers',
    specs: { Tank: '30 Liters', Coating: 'Enamel Anti-Rust Tank', Insulation: 'PUF Thermal' },
  }),
  makeProduct(48, 'Canon IGWH-24DD Instant Gas Water Heater (12L)', 'Water Geysers & Heaters', 'Instant Gas Water Heater', 'Canon', 37300, {
    regularPrice: 42400,
    images: ['/almumtaz-assets/images/geyser_instant_gas_1796014794296.jpg'],
    badges: ['Hot'],
    featuredRow: 'Water Geysers',
    specs: { FlowRate: '12 Liters/Min', Ignition: 'Auto Zero-Pressure', Fuel: 'Natural Gas / LPG' },
  }),
  makeProduct(49, 'Super Asia GEH-735 AI Twin Electric & Gas Geyser', 'Water Geysers & Heaters', 'Twin Electric & Gas Water Heater', 'Super Asia', 88900, {
    regularPrice: 95000,
    badges: ['Top Seller'],
    featuredRow: 'Water Geysers',
    specs: { Capacity: '35 Gallons', DualMode: 'Electric + Gas Hybrid', Gauge: 'Heavy Duty 12-Gauge' },
  }),
  makeProduct(50, 'GFC GF-6700 Supreme AC/DC Room Air Cooler (55L)', 'Air Coolers & Water Coolers', 'AC/DC Inverter Room Air Coolers', 'GFC', 27200, {
    variants: [{ label: 'Model', options: ['GFC GF-6700 AC/DC 55L (PKR 27,200)', 'Boss ECM 9000 Ice Box 115L (PKR 38,999)'] }],
    badges: ['Top Seller'],
    specs: { Tank: '55 Liters', Power: '12V DC Solar + 220V AC', Pads: 'Honeycomb Cooling' },
  }),
  makeProduct(51, 'Royal RAP-5000 Air Purifier', 'Air Purifiers', 'HEPA Room Air Purifiers', 'Royal', 27990, {
    regularPrice: 39999,
    badges: ['11.11 Sale'],
    specs: { Filter: 'True HEPA H13 + Carbon', Coverage: 'Up to 450 sq.ft', Sensor: 'PM2.5 Smart Indicator' },
  }),
  makeProduct(52, 'Orient Icon 2 Taps Water Dispenser Black', 'Water Dispensers', '2 Taps Hot & Cold', 'Orient', 29400, {
    regularPrice: 34000,
    badges: ['Hot'],
    specs: { Taps: '2 Taps (Hot & Cold)', Tank: 'Food-Grade Stainless Steel', Color: 'Matte Black' },
  }),
  makeProduct(53, 'Dawlance 1051 Glass Door Cloud White Water Dispenser (3 Taps + Fridge)', 'Water Dispensers', 'Glass Door Dispensers', 'Dawlance', 42999, {
    badges: ['Hot'],
    specs: { Taps: '3 Taps (Hot, Normal, Cold)', Cabinet: 'Built-in Mini Refrigerator', Door: 'Cloud White Glass' },
  }),
  makeProduct(54, 'Dawlance DWMO 4215CR 20L Mini Oven', 'Kitchen Appliances', 'Microwave Oven', 'Dawlance', 24300, {
    variants: [{ label: 'Model', options: ['DWMO 4215CR 20L Mini (PKR 24,300)', 'DW 395 HCG Grilling Microwave (PKR 32,000)'] }],
    specs: { Capacity: '20 Liters', Modes: 'Defrost & Rapid Heat', Finish: 'Mirror Chrome' },
  }),
  makeProduct(55, 'Anex AG-2174 Induction Cooker', 'Kitchen Appliances', 'Induction Cooker', 'Anex', 16000, {
    regularPrice: 20000,
    variants: [{ label: 'Model', options: ['AG-2174 Induction Cooker (PKR 16,000)', 'AG-2150 Food Processor (PKR 21,000)'] }],
    badges: ['11.11 Sale'],
    specs: { Power: '2000W Fast Induction', Surface: 'Crystal Ceramic Plate', Display: 'Digital Touch' },
  }),
  makeProduct(56, 'Dawlance DWHS-7031 Hair Straightener', 'Small Appliances', 'Hair Straightener', 'Dawlance', 5999, {
    regularPrice: 10199,
    variants: [{ label: 'Item', options: ['Dawlance Hair Straightener (PKR 5,999)', 'Anex AG-1076 Dry Iron (PKR 8,000)'] }],
    badges: ['11.11 Sale'],
    specs: { Plates: 'Ceramic Tourmaline', HeatUp: '30-Second Fast Heat', Warranty: '2 Years Official' },
  }),

  // MOBILE PHONES (57-60)
  makeProduct(57, 'Xiaomi Redmi 13C (6GB RAM, 128GB Storage, 5000mAh)', 'Mobile Phones & Accessories', 'Android Smartphones', 'Xiaomi', 30999, {
    variants: [{ label: 'Color', options: ['Midnight Black', 'Navy Blue', 'Clover Green'] }],
    badges: ['Hot'],
    specs: { RAM: '6 GB', Storage: '128 GB', Battery: '5000 mAh', Approval: 'PTA Approved Official' },
  }),
  makeProduct(58, 'Vivo Y04 (4GB/6GB RAM, 128GB Storage, 5000mAh)', 'Mobile Phones & Accessories', 'Android Smartphones', 'Vivo', 32000, {
    priceRangeText: 'PKR 32,000 – PKR 36,000',
    variants: [{ label: 'RAM / Storage', options: ['4GB / 128GB (PKR 32,000)', '6GB / 128GB (PKR 36,000)'] }],
    specs: { Storage: '128 GB', Battery: '5000 mAh', Approval: 'PTA Approved Official' },
  }),
  makeProduct(59, 'Vivo Y19s (6GB RAM, 128GB Storage, 5500mAh)', 'Mobile Phones & Accessories', 'Android Smartphones', 'Vivo', 43000, {
    badges: ['Top Seller'],
    specs: { RAM: '6 GB', Storage: '128 GB', Battery: '5500 mAh Ultra Battery', Approval: 'PTA Approved Official' },
  }),
  makeProduct(60, 'Vivo V60 Lite 5G (8GB/12GB RAM, 256GB Storage)', 'Mobile Phones & Accessories', '5G Smartphones', 'Vivo', 77000, {
    priceRangeText: 'PKR 77,000 – PKR 95,000',
    variants: [{ label: 'RAM / Storage', options: ['8GB / 256GB (PKR 77,000)', '12GB / 256GB (PKR 95,000)'] }],
    badges: ['Hot', 'New'],
    featuredRow: 'Top Sellers',
    specs: { Network: '5G Ready', Display: '120Hz AMOLED', Storage: '256 GB', Approval: 'PTA Approved Official' },
  }),

  // ELECTRIC SCOOTERS (61-67)
  makeProduct(61, 'United Classy Pro Electric Scooter (70 Km/h, 60V)', 'Vehicles / Electric Scooters', 'Electric Scooters', 'United', 155000, {
    badges: ['New'],
    featuredRow: 'Electric Scooters',
    specs: { TopSpeed: '70 Km/h', Battery: '60V Lithium/Graphene', Brakes: 'Front Disc Brake', CostPerKm: 'Under PKR 1.5/km' },
  }),
  makeProduct(62, 'United Smart Pro Electric Scooter (70 Km/h, 60V)', 'Vehicles / Electric Scooters', 'Electric Scooters', 'United', 172000, {
    badges: ['New'],
    specs: { TopSpeed: '70 Km/h', Battery: '60V High-Capacity', Display: 'Digital Speedometer' },
  }),
  makeProduct(63, 'United Sharp Pro Electric Scooter (70 Km/h, 72V 28Ah)', 'Vehicles / Electric Scooters', 'Electric Scooters', 'United', 199000, {
    images: ['/almumtaz-assets/images/scooter_sport_ev_1796014796381.jpg'],
    featuredRow: 'Electric Scooters',
    specs: { TopSpeed: '70 Km/h', Battery: '72V 28Ah', Motor: 'High Torque Hub Motor' },
  }),
  makeProduct(64, 'Yadea Ruibin Electric Scooter E-Bike (45 Km/h, 90KM Range)', 'Vehicles / Electric Scooters', 'E-Bikes', 'Yadea', 204000, {
    specs: { TopSpeed: '45 Km/h', Range: '90 KM per Charge', Battery: 'TTFAR Graphene Battery' },
  }),
  makeProduct(65, 'Yadea T5 Electric Scooter E-Bike (50 Km/h, Graphene Battery, 105KM Range)', 'Vehicles / Electric Scooters', 'E-Bikes', 'Yadea', 248500, {
    images: ['/almumtaz-assets/images/scooter_sport_ev_1796014796381.jpg'],
    badges: ['Top Seller', 'New'],
    featuredRow: 'Electric Scooters',
    specs: { TopSpeed: '50 Km/h', Range: '105 KM per Charge', Battery: 'TTFAR 3.0 Graphene', Lighting: 'Full LED Matrix' },
  }),
  makeProduct(66, 'Yadea G5 Electric Scooter E-Bike (55 Km/h, Graphene Battery, 105KM Range)', 'Vehicles / Electric Scooters', 'E-Bikes', 'Yadea', 280000, {
    images: ['/almumtaz-assets/images/scooter_sport_ev_1796014796381.jpg'],
    badges: ['Hot'],
    featuredRow: 'Electric Scooters',
    specs: { TopSpeed: '55 Km/h', Range: '105 KM per Charge', Storage: '26L Under-Seat Boot' },
  }),
  makeProduct(67, 'Yadea EPOC H Electric Scooter E-Bike (60 Km/h, 3.2 kW, 72V 38Ah)', 'Vehicles / Electric Scooters', 'Electric Scooters', 'Yadea', 350000, {
    images: ['/almumtaz-assets/images/scooter_sport_ev_1796014796381.jpg'],
    badges: ['New'],
    specs: { TopSpeed: '60 Km/h', Motor: '3.2 kW Peak Power', Battery: '72V 38Ah Graphene', Range: '120+ KM Range' },
  }),

  // ADDITIONAL REAL BRAND FLAGSHIPS (68-78)
  makeProduct(68, 'Gree GS-18PITH11S Pular 1.5 Ton T3 Inverter Split AC', 'Air Conditioners', 'T3 Inverter ACs', 'Gree', 162000, {
    regularPrice: 185000,
    images: ['/almumtaz-assets/images/ac_inverter_unit_1795865352192.jpg'],
    variantImages: {
      '1.5 Ton White': '/almumtaz-assets/images/ac_inverter_unit_1795865352192.jpg',
      '1.5 Ton Mirror Black': '/almumtaz-assets/images/ac_mirror_black_inverter_1796014791973.jpg',
    },
    variants: [{ label: 'Edition', options: ['1.5 Ton White', '1.5 Ton Mirror Black'] }],
    badges: ['Top Seller'],
    featuredRow: 'Air Conditioners',
    specs: { Capacity: '1.5 Ton', Compressor: 'G10 T3 Inverter', PowerSaving: 'Up to 65%', Warranty: '10 Years Compressor' },
  }),
  makeProduct(69, 'PEL Prinvo Glass Door 23500 Double Door Refrigerator', 'Refrigerators & Deep Freezers', 'Top Mount Double Door', 'PEL', 82500, {
    regularPrice: 94000,
    images: ['/almumtaz-assets/images/refrigerator_glass_door_1795865353687.jpg'],
    badges: ['11.11 Sale'],
    featuredRow: 'Refrigerators & Freezers',
    specs: { Capacity: '14 Cu.ft', Door: 'Curved Glass Door', Compressor: 'Low Voltage Turbo' },
  }),
  makeProduct(70, 'TCL 55C655 55" 4K QLED Pro Google TV', 'LED TVs & Audio', 'QLED TV', 'TCL', 142000, {
    regularPrice: 168000,
    images: ['/almumtaz-assets/images/tv_cinema_qled_large_1796014792348.jpg'],
    variants: [{ label: 'Screen Size', options: ['55" 4K QLED (PKR 142,000)', '65" 4K QLED (PKR 198,000)'] }],
    variantImages: {
      '55" 4K QLED (PKR 142,000)': '/almumtaz-assets/images/tv_cinema_qled_large_1796014792348.jpg',
      '65" 4K QLED (PKR 198,000)': '/almumtaz-assets/images/tv_cinema_qled_large_1796014792348.jpg',
    },
    badges: ['Hot', 'Top Seller'],
    featuredRow: 'LED TVs',
    specs: { ScreenSize: '55 Inch', Panel: 'QLED Pro 120Hz DLG', Audio: 'ONKYO 2.1ch Subwoofer' },
  }),
  makeProduct(71, 'Samsung 55" DU7000 Crystal 4K UHD Smart TV', 'LED TVs & Audio', 'Smart 4K UHD LED', 'Samsung', 174900, {
    regularPrice: 199000,
    images: ['/almumtaz-assets/images/tv_cinema_qled_large_1796014792348.jpg'],
    variants: [{ label: 'Screen Size', options: ['55" Crystal 4K', '65" Crystal 4K'] }],
    badges: ['New'],
    featuredRow: 'LED TVs',
    specs: { ScreenSize: '55 Inch', Processor: 'Crystal Processor 4K', OS: 'Tizen Smart Hub' },
  }),
  makeProduct(72, 'LG ThinQ 9KG AI Direct Drive Front Load Washer', 'Washers & Dryers', 'Automatic Front Load', 'LG', 214000, {
    regularPrice: 238000,
    images: ['/almumtaz-assets/images/front_load_washer_1795865355700.jpg'],
    badges: ['Hot'],
    featuredRow: 'Washers & Dryers',
    specs: { Capacity: '9 KG', Motor: 'AI Direct Drive Inverter', Hygiene: 'Steam+ 99.9% Allergen Care' },
  }),
  makeProduct(73, 'Hisense 55U6K 55" Mini-LED ULED 4K Google TV', 'LED TVs & Audio', 'QLED TV', 'Hisense', 148500, {
    regularPrice: 175000,
    images: ['/almumtaz-assets/images/tv_cinema_qled_large_1796014792348.jpg'],
    badges: ['11.11 Sale'],
    featuredRow: 'LED TVs',
    specs: { ScreenSize: '55 Inch', Panel: 'Mini-LED Quantum Dot', HDR: 'Dolby Vision IQ' },
  }),
  makeProduct(74, 'Kenwood eLuxury Plus 1.5 Ton DC Inverter AC', 'Air Conditioners', 'Heat & Cool ACs', 'Kenwood', 152500, {
    regularPrice: 174000,
    images: ['/almumtaz-assets/images/ac_mirror_black_inverter_1796014791973.jpg'],
    badges: ['Hot'],
    specs: { Capacity: '1.5 Ton', EnergySaving: 'Up to 75% eInverter', Mode: 'Heat & Cool' },
  }),
  makeProduct(75, 'Sony BRAVIA 55" X75K 4K Ultra HD Google TV', 'LED TVs & Audio', 'Google TV', 'Sony', 219000, {
    regularPrice: 245000,
    images: ['/almumtaz-assets/images/tv_cinema_qled_large_1796014792348.jpg'],
    badges: ['New'],
    specs: { ScreenSize: '55 Inch', Processor: '4K Processor X1', Audio: 'Clear Phase Speaker' },
  }),
  makeProduct(76, 'Midea BreezeleSS+ 1.5 Ton Inverter AC', 'Air Conditioners', 'T3 Inverter ACs', 'Midea', 139000, {
    regularPrice: 158000,
    images: ['/almumtaz-assets/images/ac_inverter_unit_1795865352192.jpg'],
    badges: ['11.11 Sale'],
    specs: { Capacity: '1.5 Ton', Airflow: '7928 Mini-Hole TwinFlap', PowerSaving: 'iECO Mode' },
  }),
  makeProduct(77, 'Tecno Spark 30 Pro (8GB RAM, 256GB Storage, AMOLED)', 'Mobile Phones & Accessories', 'Android Smartphones', 'Tecno', 44999, {
    regularPrice: 49999,
    images: ['/almumtaz-assets/images/flagship_smartphone_pro_1795868492287.jpg'],
    variants: [{ label: 'RAM / Storage', options: ['8GB / 128GB', '8GB / 256GB'] }],
    badges: ['Hot'],
    specs: { RAM: '8 GB', Storage: '256 GB', Display: '120Hz AMOLED', Approval: 'PTA Approved Official' },
  }),
  makeProduct(78, 'Ecostar 43" CX-43UD962 4K UHD Google TV', 'LED TVs & Audio', 'Google TV', 'Ecostar', 84500, {
    regularPrice: 98000,
    images: ['/almumtaz-assets/images/qled_smart_tv_1795865354850.jpg'],
    badges: ['11.11 Sale'],
    specs: { ScreenSize: '43 Inch', Resolution: '4K UHD', OS: 'Official Google TV' },
  }),
];

function makeBranch(
  index: number,
  branchName: string,
  city: string,
  managerName: string,
  managerPhone: string,
  address: string,
  lat: number,
  lng: number
): Branch {
  const q = encodeURIComponent(`${branchName}, ${address}`);
  return {
    id: `branch-${index}`,
    branchName,
    city,
    managerName,
    managerPhone,
    whatsappNumber: normalizePakistanPhone(managerPhone),
    address,
    timings: 'Mon – Sun: 10:00 AM – 10:00 PM',
    googleMapsEmbedUrl: `https://maps.google.com/maps?q=${q}&t=&z=14&ie=UTF8&iwloc=&output=embed`,
    googleMapsDirectUrl: `https://www.google.com/maps/search/?api=1&query=${q}`,
    lat,
    lng,
  };
}

export const SEED_BRANCHES: Branch[] = [
  makeBranch(1, 'Head Office DHA Phase 6', 'Lahore', 'Head Office Support', '0329-9931199', '3rd Floor Plaza # 167, Sector C, Sector CCA, DHA Phase 6, Lahore', 31.4742, 74.4425),
  makeBranch(2, 'Airport Road Branch', 'Lahore', 'Branch Manager', '0316-7774427', 'Airport Road, Bhatta Chowk, Lahore', 31.4945, 74.4052),
  makeBranch(3, 'Shadbagh Branch', 'Lahore', 'Irfan', '0316-7772150', 'Almumtaz Electronics, Toke Wala Chowk, Shadbagh, Lahore', 31.5882, 74.3426),
  makeBranch(4, 'Batapur Branch', 'Lahore', 'Nadeem', '0316-7771440', 'Almumtaz Electronics, Near Doce Bakery, Batapur, Lahore', 31.5924, 74.4776),
  makeBranch(5, 'Shalimar 1 Branch', 'Lahore', 'Branch Manager', '0316-7772140', 'Al Mumtaz Electronics, Shalimar Link Road, Lahore', 31.5761, 74.3821),
  makeBranch(6, 'Shalimar 2 Dawlance Center', 'Lahore', 'Branch Manager', '0316-7772151', 'Al Mumtaz Electronics, Shalimar Link Road (Dawlance Center), Lahore', 31.5774, 74.3840),
  makeBranch(7, 'Shahdara 1 Haier Store', 'Lahore', 'Branch Manager', '0310-3337458', 'Al Mumtaz Electronics, Opp PTCL Exchange, Shahdara, Lahore', 31.6184, 74.2932),
  makeBranch(8, 'Shahdara 2 Branch', 'Lahore', 'Branch Manager', '0316-7774423', 'Almumtaz Electronics, Opp Palace Marriage Hall, Shahdara, Lahore', 31.6202, 74.2910),
  makeBranch(9, 'Abid Market / Qartaba Chowk Branch', 'Lahore', 'Branch Manager', '0310-3337417', 'Qartaba Chowk, Temple Road, Opposite Bank Al-Habib, Abid Market, Lahore', 31.5515, 74.3168),
  makeBranch(10, 'Chungi Amar Sidhu Branch', 'Lahore', 'Zohaib Khan', '0321-4024704', 'Opp. General Hospital, Near Yasir Broast, Chungi Amar Sidhu, Lahore', 31.4547, 74.3531),
  makeBranch(11, 'Sanda Branch', 'Lahore', 'Branch Manager', '0329-9931199', 'Sanda Road, Lahore', 31.5632, 74.2916),
  makeBranch(12, 'Raiwind Branch', 'Other', 'Branch Manager', '0316-7774478', 'Al Mumtaz Group of Electronics, Near Jawa Jump, Railway Road, Raiwind', 31.2489, 74.2153),
  makeBranch(13, 'Sharqpur Branch', 'Sheikhupura', 'Branch Manager', '0316-7774425', 'Almumtaz Electronics, Opp Girls College, Sharqpur', 31.4606, 74.1008),
  makeBranch(14, 'Sheikhupura Branch', 'Sheikhupura', 'Hafiz Mubashir', '0310-7775102', 'Al Mumtaz Electronics, Gujranwala Road, 32 Chowk, Opposite Tariq Hospital, Sheikhupura', 31.7131, 73.9783),
  makeBranch(15, 'Faisalabad Branch', 'Faisalabad', 'Azeem Hussain', '0321-7177775', 'Al Mumtaz Electronics, Lal Pump Main Road, Samanabad, Mohalla Aminabad, Faisalabad', 31.4187, 73.0791),
  makeBranch(16, 'Kasur Branch', 'Kasur', 'Branch Manager', '0308-4438229', 'Kot Ghulam Muhammad, Nazad Hussainia Masjid, Kacheri Road, Kasur', 31.1179, 74.4408),
  makeBranch(17, 'Khuddian Branch', 'Kasur', 'Branch Manager', '0310-3337417', 'Almumtaz Electronics, Opp HBL Bank, Kasur Road, Khuddian', 30.9854, 74.2812),
  makeBranch(18, 'Ellahabad Branch', 'Kasur', 'Nisar Ahmad', '0310-7778747', 'Almumtaz Electronics, Opp Meezan Bank, Depalpur Road, Ellahabad', 30.8965, 74.0176),
  makeBranch(19, 'Renala Khurd Branch', 'Okara', 'M. Javed', '0310-7778747', 'Almumtaz Electronics, Ghalla Mandi, Near HBL Bank, Renala Khurd', 30.8789, 73.5954),
  makeBranch(20, 'Okara Main Branch', 'Okara', 'M. Akram', '0310-7778714', 'Almumtaz Electronics, Benazir Road, Near Railway Phatak, Okara', 30.8081, 73.4458),
  makeBranch(21, 'Saim-4 Haier Store (Okara-2)', 'Okara', 'Waqar Qaiser', '0310-7778713', 'Saim Electronics, Near Hassan Rasheed Hospital, Benazir Road, Okara', 30.8102, 73.4491),
  makeBranch(22, 'Depalpur Branch', 'Okara', 'Asim Riaz', '0310-8133352', 'Kasur Road, Near General Bus Stand, Opp. Gillani CNG & Petrol Pump, Depalpur', 30.6708, 73.6531),
  makeBranch(23, 'Sahiwal Branch', 'Sahiwal', 'Branch Manager', '0310-3337452', 'Al Mumtaz Electronics, Church Road, Sahiwal', 30.6682, 73.1114),
  makeBranch(24, 'Chichawatni Branch', 'Sahiwal', 'Mumtaz Dogar', '0300-8881011', 'Al Mumtaz Electronics, College Road, Near Unique School, Hayatabad, Chichawatni', 30.5333, 72.6915),
  makeBranch(25, 'Mian Channu Branch', 'Other', 'Shoaib', '0310-7778712', 'Al Mumtaz Electronics, Opposite Jazz Franchise, Moulvi Hadayat Ullah Road, Mian Channu', 30.4407, 72.3543),
  makeBranch(26, 'Kamalia Branch', 'Toba Tek Singh', 'Ali', '0313-1728922', 'Al-Mumtaz Electronics, Opposite New Palace Cinema, Chichawatni Road, Kamalia', 30.7271, 72.6461),
  makeBranch(27, 'Pir Mahal Branch', 'Toba Tek Singh', 'Ramzan', '0301-7291529', 'Almumtaz Electronics, Ghosia Chowk, Rajana Road, Pir Mahal', 30.7666, 72.4345),
  makeBranch(28, 'Toba Tek Singh Branch', 'Toba Tek Singh', 'Aslam', '0334-7688786', 'Old City Patwar Khana Wali Street, Irshad Plaza, Toba Tek Singh', 30.9709, 72.4827),
  makeBranch(29, 'Vehari-1 Main Branch', 'Vehari', 'Allah Rakha', '0300-9614365', 'Almumtaz Electronics, Club Road, Vehari', 30.0445, 72.3556),
  makeBranch(30, 'Vehari-2 & Honda Center', 'Vehari', 'Abdul Rauf', '0301-7393284', 'Al-Mumtaz Electronics, Club Road, Near Bagh Wali Masjid, Vehari', 30.0458, 72.3574),
  makeBranch(31, 'Saim-2 Vehari Branch', 'Vehari', 'Faisal', '0302-3590846', 'Saim Electronics, Near Qaumi Bachat Bank, Shaheen Market, Club Road, Vehari', 30.0431, 72.3539),
  makeBranch(32, 'Orient Burewala-1 Branch', 'Burewala', 'Naeem', '0308-2351875', 'Al Mumtaz Orient Center, Opposite Clinix Pharmacy, Vehari Bazar, Burewala', 30.1667, 72.6506),
  makeBranch(33, 'Burewala-2 & 3 Honda Link', 'Burewala', 'Ahmad Shakeel / Atif', '0310-3337434', 'Al Mumtaz Honda Link, Shahbaz Chowk, Joya Road, Burewala', 30.1684, 72.6542),
  makeBranch(34, 'Electronics Burewala-4', 'Burewala', 'Khalil', '0300-3945103', 'Almumtaz Electronics, Vehari Bazar, Burewala', 30.1659, 72.6498),
  makeBranch(35, 'Saim Burewala-5', 'Burewala', 'Waqar', '0300-0416293', 'Saim Electronics, Opp WAPDA Office, Vehari Bazar, Burewala', 30.1642, 72.6481),
];

export const SEED_SETTINGS: SiteSettings = {
  brandName: 'Al Mumtaz Group of Electronics',
  logoText: 'Almumtaz-electronics',
  tickerText:
    'Sale Live: Electronics prices may vary with exchange rates. Call +92 329 9931199 to confirm live stock & pricing  |  Easy Monthly Installments (Min. 25% Down Payment)  |  Official Brand Warranty Across 50+ Branches',
  helplineDisplay: '+92 329 9931199',
  helplinePhone: '03299931199',
  whatsappSupport: '923299931199',
  supportEmail: 'support@almumtaz.com.pk',
  headOfficeAddress: '3rd Floor Plaza # 167, Sector C, Sector CCA, DHA Phase 6, Lahore',
  minDownPaymentPercent: 25,
  monthlyMarkupRatePercent: 2.5,
  freeShippingThreshold: 50000,
  heroSlides: [
    {
      id: 'slide-1',
      kicker: '11.11 Mega Electronics Sale',
      title: 'Up to 25% Off Genuine Home Appliances',
      subtitle: 'Official brand warranty across 50+ Al Mumtaz showrooms in Punjab with fast Cash on Delivery and direct showroom support.',
      ctaText: 'Shop 11.11 Deals',
      ctaLink: '/shop?sale=1',
      accentColor: '#D32F2F',
      visualCategory: 'Air Conditioners',
      badgeText: '11.11 SALE LIVE',
    },
    {
      id: 'slide-2',
      kicker: 'Easy Monthly Installments',
      title: 'Own Any Appliance Starting at 25% Down Payment',
      subtitle: 'Flexible 3, 6, 9, and 12-month installment plans available directly at checkout with quick branch approval.',
      ctaText: 'Shop Easy EMI',
      ctaLink: '/shop',
      accentColor: '#2563EB',
      visualCategory: 'Refrigerators & Deep Freezers',
      badgeText: 'MIN. 25% DOWN',
    },
    {
      id: 'slide-3',
      kicker: 'Home Cinema Collection',
      title: 'Haier & TCL 4K QLED Google TVs Series',
      subtitle: 'Bezel-less Quantum Dot brilliance from 32" to 75" with Dolby Vision, Dolby Atmos, and official manufacturer warranty.',
      ctaText: 'Explore LED TVs',
      ctaLink: '/shop?category=LED%20TVs%20%26%20Audio',
      accentColor: '#0F172A',
      visualCategory: 'LED TVs & Audio',
      badgeText: '4K QLED SERIES',
    },
    {
      id: 'slide-4',
      kicker: 'Up to 65% Electricity Savings',
      title: 'Dawlance, Gree & Haier DC Inverter ACs',
      subtitle: 'T3 tropicalized compressors built for Pakistani summers with low-voltage startup and copper condensers.',
      ctaText: 'Browse Inverter ACs',
      ctaLink: '/shop?category=Air%20Conditioners',
      accentColor: '#0284C7',
      visualCategory: 'Air Conditioners',
      badgeText: 'T3 INVERTER',
    },
    {
      id: 'slide-5',
      kicker: 'Zero-Fuel Commuting',
      title: 'Yadea & United Electric Scooters',
      subtitle: 'Graphene battery technology with up to 120 KM range per charge—available on cash and easy monthly installments.',
      ctaText: 'View E-Scooters',
      ctaLink: '/shop?category=Vehicles%20%2F%20Electric%20Scooters',
      accentColor: '#16A34A',
      visualCategory: 'Vehicles / Electric Scooters',
      badgeText: 'NEW ARRIVALS',
    },
  ],
  videos: [
    {
      id: 'vid-1',
      title: '5 Reasons Why Customers Choose Al-Mumtaz Group of Electronics',
      youtubeUrl: 'https://www.youtube.com/watch?v=ciwfyLQCNtY',
      youtubeId: 'ciwfyLQCNtY',
      duration: '03:18',
      category: 'Why Al Mumtaz',
    },
    {
      id: 'vid-2',
      title: 'Welcome to Al-Mumtaz Group of Electronics',
      youtubeUrl: 'https://www.youtube.com/watch?v=EQWvfPZofAE',
      youtubeId: 'EQWvfPZofAE',
      duration: '02:45',
      category: 'Brand Film',
    },
    {
      id: 'vid-3',
      title: '11.11 Mega Sale Campaign — Exclusive Appliance Deals',
      youtubeUrl: 'https://www.youtube.com/watch?v=ijwHJkJvAJ0',
      youtubeId: 'ijwHJkJvAJ0',
      duration: '01:52',
      category: 'Campaign',
    },
    {
      id: 'vid-4',
      title: 'Al-Mumtaz Official Store Tour & Showroom Walkthrough',
      youtubeUrl: 'https://www.youtube.com/watch?v=cKstvPNwB7E',
      youtubeId: 'cKstvPNwB7E',
      duration: '04:10',
      category: 'Showroom Tour',
    },
    {
      id: 'vid-5',
      title: 'Grand Opening of Sanda Branch Lahore',
      youtubeUrl: 'https://www.youtube.com/watch?v=BrfIMh02eVU',
      youtubeId: 'BrfIMh02eVU',
      duration: '02:29',
      category: 'Branch Launch',
    },
  ],
  socialLinks: {
    facebook: 'https://www.facebook.com/almumtazelectronics',
    instagram: 'https://www.instagram.com/almumtazelectronics',
    youtube: 'https://www.youtube.com/@almumtazelectronics',
  },
  policies: {
    aboutUs:
      'Al Mumtaz Group of Electronics is one of Pakistan’s most trusted home appliances and electronics retail networks, operating 50+ showrooms across Lahore, Okara, Sahiwal, Vehari, Burewala, Faisalabad, Sheikhupura, Kasur, and Toba Tek Singh. We partner directly with official brands including Dawlance, Haier, Gree, TCL, AUX, Orient, Canon, Super Asia, Yadea, and United to deliver 100% factory-sealed products on both Cash and Easy Monthly Installments.',
    careers:
      'Join Pakistan’s fastest-growing electronics retail network. We regularly hire Branch Managers, Sales Advisors, Installment Verification Officers, Logistics Coordinators, and Technical Support Specialists across Lahore and Punjab. Send your CV to support@almumtaz.com.pk or visit our Head Office at DHA Phase 6, Lahore.',
    deliveryInfo:
      'Orders placed before 4:00 PM in Lahore, Okara, Sahiwal, Vehari, Burewala, and Faisalabad are eligible for same-day or next-day showroom dispatch. Free delivery is available on qualifying orders above PKR 50,000.',
    returnRefundPolicy:
      'All appliances carry official manufacturer brand warranties. If a factory-sealed unit arrives damaged or defective on delivery, report it within 48 hours to +92 329 9931199 with your order ID for an immediate inspection, replacement, or refund according to brand policy.',
    termsConditions:
      'Due to frequent currency exchange rate fluctuations in Pakistan, listed electronics prices are subject to change without prior notice. Please confirm live availability by calling +92 329 9931199. Installment plans require a minimum 25% down payment, valid Pakistani CNIC, and local guarantor verification. Monthly installments fall due on the 1st of each month.',
    privacyPolicy:
      'Al Mumtaz Group of Electronics safeguards your personal details, CNIC, and contact number strictly for order confirmation, installment verification, customer service, and payment record keeping.',
    faqs: [
      {
        question: 'What is the minimum down payment for Easy Monthly Installments?',
        answer: 'The minimum down payment is 25% of the appliance price. You can choose a higher down payment (up to 75%) and flexible 3, 6, 9, or 12-month tenure plans.',
      },
      {
        question: 'How does order verification work?',
        answer: 'After submitting a cash order or installment application, you receive a quick verification code on WhatsApp to confirm your booking with our showroom team.',
      },
      {
        question: 'When are monthly installments due and how do I check my payment record?',
        answer: 'All approved installment schedules are due on the 1st of every month. You can view your full schedule, balance, and payment receipts anytime using the Track Order portal.',
      },
      {
        question: 'Are all appliances covered by official brand warranty?',
        answer: 'Yes. Every Air Conditioner, Refrigerator, LED TV, Washer, Geyser, Smartphone, and Electric Scooter sold by Al Mumtaz Group of Electronics is 100% genuine with official manufacturer warranty cards.',
      },
      {
        question: 'Can I pick up my order from my nearest Al Mumtaz showroom?',
        answer: 'Yes! Use our Branches directory to locate any of our listed showrooms, call or WhatsApp the Branch Manager directly, and navigate using the built-in Google Maps link.',
      },
    ],
  },
};

export const SEED_FEEDBACK: FeedbackEntry[] = [
  {
    id: 'fb-1',
    customerName: 'Muhammad Salman Tariq',
    city: 'Lahore',
    branchName: 'Shadbagh Branch',
    rating: 5,
    comment: 'Purchased a Haier 1.5 Ton Triple Inverter AC on 6-month installment. Verification was completed same day and monthly payment tracking is super smooth.',
    createdAt: '2026-10-14T11:20:00.000Z',
  },
  {
    id: 'fb-2',
    customerName: 'Amina Bilal',
    city: 'Okara',
    branchName: 'Okara Main Branch',
    rating: 5,
    comment: 'Ordered the Dawlance 9160 Avante Plus fridge with Cash on Delivery. Smooth confirmation and prompt next-day delivery to our doorstep.',
    createdAt: '2026-10-22T16:40:00.000Z',
  },
  {
    id: 'fb-3',
    customerName: 'Zeeshan Ashraf',
    city: 'Vehari',
    branchName: 'Vehari-1 Main Branch',
    rating: 5,
    comment: 'Got a Yadea T5 Electric Scooter from Vehari Club Road branch. Manager Allah Rakha guided us clearly through the 25% down payment plan.',
    createdAt: '2026-11-05T09:15:00.000Z',
  },
];
