export interface ProductVariant {
  label: string;
  options: string[];
}

export interface Product {
  id: string;
  sku: string;
  title: string;
  slug: string;
  category: string;
  subcategory: string;
  brand: string;
  regularPrice: number;
  salePrice: number;
  discountPercent: number;
  callForPrice: boolean;
  stockStatus: 'In Stock' | 'Sold Out';
  variants: ProductVariant[];
  specifications: Record<string, string>;
  images: string[];
  variantImages?: Record<string, string>;
  videoUrl: string;
  rating: number;
  badges: string[];
  installmentEligible: boolean;
  featuredRow?: string;
  priceRangeText?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
  promoBadge: string;
  subcategories: string[];
  brands: string[];
  displayCount: number;
  sortOrder: number;
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  featured: boolean;
}

export interface Branch {
  id: string;
  branchName: string;
  city: string;
  managerName: string;
  managerPhone: string;
  whatsappNumber: string;
  address: string;
  timings: string;
  googleMapsEmbedUrl: string;
  googleMapsDirectUrl: string;
  lat: number;
  lng: number;
}

export interface HeroSlide {
  id: string;
  kicker: string;
  title: string;
  subtitle: string;
  ctaText: string;
  ctaLink: string;
  accentColor: string;
  visualCategory: string;
  badgeText: string;
}

export interface VideoItem {
  id: string;
  title: string;
  youtubeUrl: string;
  youtubeId: string;
  duration: string;
  category: string;
}

export interface PolicyPages {
  aboutUs: string;
  careers: string;
  deliveryInfo: string;
  returnRefundPolicy: string;
  termsConditions: string;
  privacyPolicy: string;
  faqs: Array<{ question: string; answer: string }>;
}

export interface SiteSettings {
  brandName: string;
  logoText: string;
  tickerText: string;
  helplineDisplay: string;
  helplinePhone: string;
  whatsappSupport: string;
  supportEmail: string;
  headOfficeAddress: string;
  minDownPaymentPercent: number;
  monthlyMarkupRatePercent: number;
  freeShippingThreshold: number;
  heroSlides: HeroSlide[];
  videos: VideoItem[];
  socialLinks: {
    facebook: string;
    instagram: string;
    youtube: string;
  };
  policies: PolicyPages;
}

export interface OrderItem {
  productId: string;
  sku: string;
  title: string;
  brand: string;
  category: string;
  variantSummary: string;
  unitPrice: number;
  quantity: number;
}

export interface OrderRecord {
  orderId: string;
  customerName: string;
  customerPhone: string;
  city: string;
  address: string;
  items: OrderItem[];
  subtotalAmount?: number;
  couponCode?: string | null;
  discountAmount?: number;
  totalAmount: number;
  paymentMethod: string;
  otpVerified: boolean;
  orderStatus: 'PENDING_OTP' | 'VERIFIED' | 'CONFIRMED' | 'DISPATCHED' | 'Delivered' | 'CANCELLED';
  notes?: string;
  createdAt: string;
}

export interface InstallmentMonthItem {
  monthNumber: number;
  dueDate: string;
  amount: number;
  status: 'PAID' | 'PENDING' | 'OVERDUE';
  paidAt: string | null;
  receiptNumber: string | null;
  receiptImageUrl: string | null;
}

export interface InstallmentRecord {
  installmentId: string;
  applicantName: string;
  fatherName: string;
  cnic: string;
  customerPhone: string;
  city: string;
  address: string;
  residenceType: string;
  occupation: string;
  monthlyIncome: number;
  nearestBranch: string;
  guarantorName: string;
  guarantorPhone: string;
  productId: string;
  productName: string;
  totalPrice: number;
  downPaymentPercent: number;
  downPaymentAmount: number;
  tenureMonths: number;
  monthlyEMI: number;
  totalPlanAmount: number;
  totalPaidSoFar: number;
  remainingBalance: number;
  nextDueDate: string | null;
  otpVerified: boolean;
  approvalStatus: 'PENDING_OTP' | 'PENDING_REVIEW' | 'APPROVED_ACTIVE' | 'COMPLETED' | 'REJECTED';
  schedule: InstallmentMonthItem[];
  createdAt: string;
}

export interface ReminderLog {
  id: string;
  installmentId: string;
  customerName: string;
  customerPhone: string;
  productName: string;
  monthNumber: number;
  tenureMonths: number;
  amount: number;
  dueDate: string;
  triggerType: 'AUTO_1ST' | 'AUTO_25TH' | 'AUTO_27TH' | 'MANUAL';
  deliveryStatus: string;
  sentAt: string;
}

export interface FeedbackEntry {
  id: string;
  customerName: string;
  city: string;
  branchName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  customerName: string;
  customerPhone: string;
  city: string;
  subject: string;
  message: string;
  status: 'UNREAD' | 'READ' | 'REPLIED' | 'RESOLVED';
  adminNote: string;
  createdAt: string;
  updatedAt: string;
}

export interface CareerApplication {
  id: string;
  fullName: string;
  phone: string;
  gmail: string;
  education: string;
  age: number;
  address: string;
  city: string;
  experience: string;
  status: 'NEW' | 'REVIEWED' | 'SHORTLISTED' | 'HIRED' | 'REJECTED';
  adminNote: string;
  createdAt: string;
  updatedAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  title: string;
  discountType: 'PERCENT' | 'FIXED';
  discountValue: number;
  minOrderAmount: number;
  maxDiscountAmount: number;
  usageLimit: number;
  usedCount: number;
  expiresAt: string;
  active: boolean;
  showOnStorefront: boolean;
  createdAt: string;
}

export interface PublicCoupon {
  code: string;
  title: string;
  discountType: 'PERCENT' | 'FIXED';
  discountValue: number;
  minOrderAmount: number;
  maxDiscountAmount: number;
  expiresAt: string;
}

export interface BootstrapPayload {
  settings: SiteSettings;
  categories: Category[];
  brands: Brand[];
  products: Product[];
  branches: Branch[];
  feedback: FeedbackEntry[];
  featuredCoupons?: PublicCoupon[];
}
