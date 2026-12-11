export type WeightUnit = 'g' | 'kg' | 'pc' | 'pack' | 'ml' | 'L';

export interface WeightOption {
  id: string;
  label: string;
  value: number;
  unit: WeightUnit;
  price: number;
  originalPrice?: number;
  serves?: string;
}

export type DietaryOption = 'eggless' | 'egg' | 'both';

export interface Product {
  id: string;
  name: string;
  hindiName?: string;
  category: string;
  description: string;
  image: string;
  weights: WeightOption[];
  flavors: string[];
  dietary: DietaryOption;
  shape?: string;
  prepTime: string;
  allowCustomMessage: boolean;
  customMessageLabel?: string;
  ingredients?: string;
  badge?: string;
  rating?: number;
  inStock: boolean;
  featured: boolean;
  createdAt: string;
}

export interface CartItem {
  cartItemId: string;
  productId: string;
  productName: string;
  category: string;
  image: string;
  weightId: string;
  weightLabel: string;
  unitPrice: number;
  selectedFlavor: string;
  selectedEggOption: 'Eggless' | 'With Egg';
  cakeMessage: string;
  quantity: number;
}

export type OrderType = 'delivery' | 'pickup';

export type OrderStatus =
  | 'Sent to WhatsApp'
  | 'Confirmed'
  | 'Preparing'
  | 'Ready'
  | 'Delivered'
  | 'Cancelled';

export interface OrderRecord {
  id: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  orderType: OrderType;
  deliveryDate: string;
  deliverySlot: string;
  address: string;
  notes: string;
  items: CartItem[];
  subtotal: number;
  status: OrderStatus;
  whatsappText: string;
}

export interface ShopSettings {
  shopName: string;
  hindiTitle: string;
  tagline: string;
  whatsappNumber: string;
  displayPhone: string;
  address: string;
  plusCode: string;
  mapsUrl: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  hoursSummary: string;
  openHour: number;
  closeHour: number;
  rating: number;
  reviewCount: number;
  deliveryNote: string;
  homeDeliveryEnabled: boolean;
  adminPinHash?: string;
  adminPinSalt?: string;
}

export interface ReviewItem {
  id: string;
  author: string;
  rating: number;
  dateLabel: string;
  text: string;
  tag?: string;
}
