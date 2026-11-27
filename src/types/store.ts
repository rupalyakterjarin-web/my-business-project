export type ProductCategory =
  | 'Three-piece collections'
  | 'Kurti & Kurta'
  | 'Salwar Kameez'
  | 'Saree'
  | 'Pakistani dresses'
  | 'Indian dresses'
  | 'Western outfits'
  | 'Tops & Tunics'
  | 'Co-ord sets'
  | 'Gowns & Party wear'
  | 'Hijab & modest fashion';

export type CollectionTag = 'New arrivals' | 'Best sellers' | 'Seasonal collections';

export type CategoryFilter = 'All' | ProductCategory | CollectionTag;

export type PaymentMethod = 'COD' | 'bKash' | 'Nagad' | 'Rocket';

export type DeliveryZone = 'Dhaka City' | 'Outside Dhaka' | 'Rayerbag Store Pickup';

export type OrderStatus = 'Placed' | 'Confirmed' | 'Shipped' | 'Delivered' | 'Cancelled';

export type PaymentStatus = 'Pending COD' | 'Verification Pending' | 'Paid';

export interface ProductReview {
  id: string;
  author: string;
  city: string;
  rating: number;
  comment: string;
  date: string;
  verified: boolean;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: ProductCategory;
  collections: CollectionTag[];
  price: number;
  originalPrice: number;
  discountPercent: number;
  rating: number;
  reviewCount: number;
  stock: number;
  sizes: string[];
  colors: { name: string; hex: string }[];
  fabric: string;
  care: string;
  description: string;
  images: string[];
  reviews: ProductReview[];
  featured?: boolean;
}

export interface CartItem {
  productId: string;
  sku: string;
  name: string;
  category: ProductCategory;
  price: number;
  originalPrice: number;
  size: string;
  color: string;
  quantity: number;
  image: string;
}

export interface Order {
  id: string;
  orderCode: string;
  userId?: string;
  customerName: string;
  phone: string;
  email?: string;
  address: string;
  city: string;
  deliveryZone: DeliveryZone;
  deliveryFee: number;
  subtotal: number;
  discountAmount: number;
  promoCode?: string;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  walletSenderNumber?: string;
  walletTrxId?: string;
  status: OrderStatus;
  items: CartItem[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PromoCampaign {
  id: string;
  bannerText: string;
  bannerActive: boolean;
  code: string;
  discountPercent: number;
  minSpend: number;
  active: boolean;
}

export interface CustomerUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  role: 'customer' | 'admin';
  wishlistIds: string[];
  createdAt: string;
}

export interface ContactInquiry {
  id: string;
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface BrandConcept {
  id: string;
  name: string;
  slogan: string;
  logoConcept: string;
  palette: { label: string; hex: string }[];
  selected?: boolean;
}
