import { DEFAULT_CATEGORIES, DEFAULT_SHOP_SETTINGS, INITIAL_PRODUCTS } from '../data/initialData';
import { CartItem, OrderRecord, Product, ShopSettings } from '../types/bakery';

const KEYS = {
  PRODUCTS: 'shakti_bakers_products_v1',
  SETTINGS: 'shakti_bakers_settings_v1',
  CATEGORIES: 'shakti_bakers_categories_v1',
  CART: 'shakti_bakers_cart_v1',
  ORDERS: 'shakti_bakers_orders_v1',
  ADMIN_AUTH: 'shakti_bakers_admin_auth_v1',
};

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function normalizeImagePath(img: string): string {
  return img.startsWith('/images/') ? img.slice(1) : img;
}

export function loadProducts(): Product[] {
  const list = safeParse<Product[]>(localStorage.getItem(KEYS.PRODUCTS), INITIAL_PRODUCTS);
  return list.map((p) => ({ ...p, image: normalizeImagePath(p.image) }));
}

export function saveProducts(products: Product[]): void {
  localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(products));
}

const LEGACY_DELIVERY_NOTE =
  'Instant Shop Pickup • Local delivery available across Narayanpur, Kothi, Semri & Fazilnagar';

export function loadSettings(): ShopSettings {
  const parsed = safeParse<Partial<ShopSettings>>(localStorage.getItem(KEYS.SETTINGS), {});
  const merged = { ...DEFAULT_SHOP_SETTINGS, ...parsed };
  if (merged.deliveryNote === LEGACY_DELIVERY_NOTE) {
    merged.deliveryNote = DEFAULT_SHOP_SETTINGS.deliveryNote;
  }
  return merged;
}

export function saveSettings(settings: ShopSettings): void {
  localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
}

export function loadCategories(): string[] {
  return safeParse<string[]>(localStorage.getItem(KEYS.CATEGORIES), DEFAULT_CATEGORIES);
}

export function saveCategories(categories: string[]): void {
  localStorage.setItem(KEYS.CATEGORIES, JSON.stringify(categories));
}

export function loadCart(): CartItem[] {
  const list = safeParse<CartItem[]>(localStorage.getItem(KEYS.CART), []);
  return list.map((item) => ({ ...item, image: normalizeImagePath(item.image) }));
}

export function saveCart(cart: CartItem[]): void {
  localStorage.setItem(KEYS.CART, JSON.stringify(cart));
}

export function loadOrders(): OrderRecord[] {
  return safeParse<OrderRecord[]>(localStorage.getItem(KEYS.ORDERS), []);
}

export function saveOrders(orders: OrderRecord[]): void {
  localStorage.setItem(KEYS.ORDERS, JSON.stringify(orders));
}

export function loadAdminSession(): boolean {
  return sessionStorage.getItem(KEYS.ADMIN_AUTH) === 'true';
}

export function saveAdminSession(isAuthed: boolean): void {
  if (isAuthed) {
    sessionStorage.setItem(KEYS.ADMIN_AUTH, 'true');
  } else {
    sessionStorage.removeItem(KEYS.ADMIN_AUTH);
  }
}

export function resetCatalogToDefault(): {
  products: Product[];
  categories: string[];
  settings: ShopSettings;
} {
  saveProducts(INITIAL_PRODUCTS);
  saveCategories(DEFAULT_CATEGORIES);
  saveSettings(DEFAULT_SHOP_SETTINGS);
  return {
    products: INITIAL_PRODUCTS,
    categories: DEFAULT_CATEGORIES,
    settings: DEFAULT_SHOP_SETTINGS,
  };
}
