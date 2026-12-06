export interface PosMenuCategory {
  id: string;
  name: string;
  icon: string;
  accentColor: string;
}

export interface PosMenuItem {
  id: string;
  categoryId: string;
  name: string;
  price: number;
  dietType: 'Non-Veg' | 'Veg' | 'Hot' | 'Cold' | 'Special';
  image: string;
  orderCount: number;
}

export interface PosTableRecord {
  id: string;
  tableNo: number;
  status: 'Available' | 'Booked';
  seats: number;
  customerInitials: string;
  currentOrderId: string | null;
}

export interface PosOrderRecord {
  id: string;
  orderCode: string;
  customerName: string;
  customerPhone: string;
  guests: number;
  tableId: string | null;
  tableNo: number | null;
  orderStatus: 'In Progress' | 'Ready' | 'Completed';
  paymentMethod: 'Cash' | 'Card / Raast';
  subtotal: number;
  tax: number;
  totalWithTax: number;
  items: {
    itemId: string;
    name: string;
    price: number;
    quantity: number;
  }[];
  createdAt: string;
}

export const SEED_POS_CATEGORIES: PosMenuCategory[] = [
  { id: 'cat-starters', name: 'Starters', icon: 'Flame', accentColor: '#ef4444' },
  { id: 'cat-main', name: 'Main Course', icon: 'Utensils', accentColor: '#06b6d4' },
  { id: 'cat-beverages', name: 'Beverages', icon: 'Coffee', accentColor: '#8b5cf6' },
  { id: 'cat-soups', name: 'Soups', icon: 'Soup', accentColor: '#f59e0b' },
  { id: 'cat-desserts', name: 'Desserts', icon: 'CakeSlice', accentColor: '#ec4899' },
  { id: 'cat-pizzas', name: 'Pizzas', icon: 'Pizza', accentColor: '#10b981' },
  { id: 'cat-mocktails', name: 'Mocktails & Shakes', icon: 'Sparkles', accentColor: '#3b82f6' },
  { id: 'cat-salads', name: 'Salads', icon: 'Salad', accentColor: '#22c55e' },
];

export const SEED_POS_ITEMS: PosMenuItem[] = [
  // Starters
  {
    id: 'item-1',
    categoryId: 'cat-starters',
    name: 'Paneer Tikka Platter',
    price: 950,
    dietType: 'Veg',
    image: '/pos-assets/images/paneer-tika.webp',
    orderCount: 210,
  },
  {
    id: 'item-2',
    categoryId: 'cat-starters',
    name: 'Charcoal Chicken Tikka',
    price: 890,
    dietType: 'Non-Veg',
    image: '/pos-assets/images/butter-chicken-4.jpg',
    orderCount: 245,
  },
  {
    id: 'item-3',
    categoryId: 'cat-starters',
    name: 'Crispy Chole Bhature',
    price: 680,
    dietType: 'Veg',
    image: '/pos-assets/images/chole-bhature.jpg',
    orderCount: 270,
  },
  {
    id: 'item-4',
    categoryId: 'cat-starters',
    name: 'Masala Dosa Supreme',
    price: 720,
    dietType: 'Veg',
    image: '/pos-assets/images/masala-dosa.jpg',
    orderCount: 220,
  },
  // Main Course
  {
    id: 'item-5',
    categoryId: 'cat-main',
    name: 'Butter Chicken Handi',
    price: 1650,
    dietType: 'Non-Veg',
    image: '/pos-assets/images/butter-chicken-4.jpg',
    orderCount: 280,
  },
  {
    id: 'item-6',
    categoryId: 'cat-main',
    name: 'Special Dum Biryani',
    price: 1250,
    dietType: 'Non-Veg',
    image: '/pos-assets/images/hyderabadibiryani.jpg',
    orderCount: 340,
  },
  {
    id: 'item-7',
    categoryId: 'cat-main',
    name: 'Mutton Rogan Josh',
    price: 2250,
    dietType: 'Non-Veg',
    image: '/pos-assets/images/rogan-josh.jpg',
    orderCount: 195,
  },
  {
    id: 'item-8',
    categoryId: 'cat-main',
    name: 'Palak Paneer Makhani',
    price: 1150,
    dietType: 'Veg',
    image: '/pos-assets/images/Saag-Paneer-1.jpg',
    orderCount: 190,
  },
  {
    id: 'item-9',
    categoryId: 'cat-main',
    name: 'Shahi Rajma Chawal Bowl',
    price: 850,
    dietType: 'Veg',
    image: '/pos-assets/images/rajma-chawal-1.jpg',
    orderCount: 180,
  },
  {
    id: 'item-10',
    categoryId: 'cat-main',
    name: 'Halwa Poori & Chana Set',
    price: 750,
    dietType: 'Veg',
    image: '/pos-assets/images/poori-sabji.webp',
    orderCount: 165,
  },
  // Beverages
  {
    id: 'item-11',
    categoryId: 'cat-beverages',
    name: 'Karak Masala Chai',
    price: 220,
    dietType: 'Hot',
    image: '/pos-assets/images/restaurant-img.jpg',
    orderCount: 320,
  },
  {
    id: 'item-12',
    categoryId: 'cat-beverages',
    name: 'Mango Lassi Fresh',
    price: 450,
    dietType: 'Cold',
    image: '/pos-assets/images/restaurant-img.jpg',
    orderCount: 215,
  },
  {
    id: 'item-13',
    categoryId: 'cat-beverages',
    name: 'Hazelnut Cold Coffee',
    price: 580,
    dietType: 'Cold',
    image: '/pos-assets/images/restaurant-img.jpg',
    orderCount: 175,
  },
  // Soups
  {
    id: 'item-14',
    categoryId: 'cat-soups',
    name: 'Chicken Corn Soup',
    price: 550,
    dietType: 'Non-Veg',
    image: '/pos-assets/images/restaurant-img.jpg',
    orderCount: 150,
  },
  {
    id: 'item-15',
    categoryId: 'cat-soups',
    name: 'Hot & Sour Szechuan',
    price: 590,
    dietType: 'Special',
    image: '/pos-assets/images/restaurant-img.jpg',
    orderCount: 140,
  },
  // Desserts
  {
    id: 'item-16',
    categoryId: 'cat-desserts',
    name: 'Warm Gulab Jamun (4 pcs)',
    price: 480,
    dietType: 'Veg',
    image: '/pos-assets/images/gulab-jamun.webp',
    orderCount: 310,
  },
  {
    id: 'item-17',
    categoryId: 'cat-desserts',
    name: 'Pistachio Zafrani Kulfi',
    price: 420,
    dietType: 'Veg',
    image: '/pos-assets/images/gulab-jamun.webp',
    orderCount: 190,
  },
  // Pizzas
  {
    id: 'item-18',
    categoryId: 'cat-pizzas',
    name: 'Crown Crust Fajita Pizza (12")',
    price: 1850,
    dietType: 'Non-Veg',
    image: '/pos-assets/images/paneer-tika.webp',
    orderCount: 205,
  },
  {
    id: 'item-19',
    categoryId: 'cat-pizzas',
    name: 'Margherita Artisan Pizza',
    price: 1450,
    dietType: 'Veg',
    image: '/pos-assets/images/masala-dosa.jpg',
    orderCount: 130,
  },
  // Mocktails & Shakes
  {
    id: 'item-20',
    categoryId: 'cat-mocktails',
    name: 'Mint Margarita Sparkler',
    price: 490,
    dietType: 'Cold',
    image: '/pos-assets/images/restaurant-img.jpg',
    orderCount: 290,
  },
  {
    id: 'item-21',
    categoryId: 'cat-mocktails',
    name: 'Belgian Oreo Thick Shake',
    price: 680,
    dietType: 'Cold',
    image: '/pos-assets/images/restaurant-img.jpg',
    orderCount: 185,
  },
  // Salads
  {
    id: 'item-22',
    categoryId: 'cat-salads',
    name: 'Grilled Chicken Caesar Salad',
    price: 980,
    dietType: 'Non-Veg',
    image: '/pos-assets/images/Saag-Paneer-1.jpg',
    orderCount: 120,
  },
  {
    id: 'item-23',
    categoryId: 'cat-salads',
    name: 'Mediterranean Greek Bowl',
    price: 820,
    dietType: 'Veg',
    image: '/pos-assets/images/chole-bhature.jpg',
    orderCount: 110,
  },
];

export const SEED_POS_TABLES: PosTableRecord[] = [
  { id: 'tbl-1', tableNo: 1, status: 'Booked', seats: 4, customerInitials: 'HK', currentOrderId: 'ord-101' },
  { id: 'tbl-2', tableNo: 2, status: 'Available', seats: 6, customerInitials: '--', currentOrderId: null },
  { id: 'tbl-3', tableNo: 3, status: 'Booked', seats: 4, customerInitials: 'SF', currentOrderId: 'ord-102' },
  { id: 'tbl-4', tableNo: 4, status: 'Available', seats: 4, customerInitials: '--', currentOrderId: null },
  { id: 'tbl-5', tableNo: 5, status: 'Booked', seats: 2, customerInitials: 'AR', currentOrderId: 'ord-103' },
  { id: 'tbl-6', tableNo: 6, status: 'Available', seats: 4, customerInitials: '--', currentOrderId: null },
  { id: 'tbl-7', tableNo: 7, status: 'Available', seats: 5, customerInitials: '--', currentOrderId: null },
  { id: 'tbl-8', tableNo: 8, status: 'Available', seats: 5, customerInitials: '--', currentOrderId: null },
  { id: 'tbl-9', tableNo: 9, status: 'Available', seats: 6, customerInitials: '--', currentOrderId: null },
  { id: 'tbl-10', tableNo: 10, status: 'Available', seats: 6, customerInitials: '--', currentOrderId: null },
  { id: 'tbl-11', tableNo: 11, status: 'Available', seats: 4, customerInitials: '--', currentOrderId: null },
  { id: 'tbl-12', tableNo: 12, status: 'Available', seats: 6, customerInitials: '--', currentOrderId: null },
];

export const SEED_POS_ORDERS: PosOrderRecord[] = [
  {
    id: 'ord-101',
    orderCode: 'POS-1041',
    customerName: 'Hamza Khan',
    customerPhone: '03004112233',
    guests: 4,
    tableId: 'tbl-1',
    tableNo: 1,
    orderStatus: 'Ready',
    paymentMethod: 'Cash',
    subtotal: 3480,
    tax: 183,
    totalWithTax: 3663,
    items: [
      { itemId: 'item-6', name: 'Special Dum Biryani', price: 1250, quantity: 2 },
      { itemId: 'item-20', name: 'Mint Margarita Sparkler', price: 490, quantity: 2 },
    ],
    createdAt: new Date(Date.now() - 28 * 60 * 1000).toISOString(),
  },
  {
    id: 'ord-102',
    orderCode: 'POS-1042',
    customerName: 'Sana Farooq',
    customerPhone: '03215556677',
    guests: 3,
    tableId: 'tbl-3',
    tableNo: 3,
    orderStatus: 'In Progress',
    paymentMethod: 'Card / Raast',
    subtotal: 2600,
    tax: 137,
    totalWithTax: 2737,
    items: [
      { itemId: 'item-5', name: 'Butter Chicken Handi', price: 1650, quantity: 1 },
      { itemId: 'item-1', name: 'Paneer Tikka Platter', price: 950, quantity: 1 },
    ],
    createdAt: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
  },
  {
    id: 'ord-103',
    orderCode: 'POS-1043',
    customerName: 'Adeel Raza',
    customerPhone: '03339998877',
    guests: 2,
    tableId: 'tbl-5',
    tableNo: 5,
    orderStatus: 'In Progress',
    paymentMethod: 'Cash',
    subtotal: 2330,
    tax: 122,
    totalWithTax: 2452,
    items: [
      { itemId: 'item-18', name: 'Crown Crust Fajita Pizza (12")', price: 1850, quantity: 1 },
      { itemId: 'item-16', name: 'Warm Gulab Jamun (4 pcs)', price: 480, quantity: 1 },
    ],
    createdAt: new Date(Date.now() - 6 * 60 * 1000).toISOString(),
  },
];
