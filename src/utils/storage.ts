import { DEFAULT_CATEGORIES, DEFAULT_SHOP_SETTINGS, INITIAL_PRODUCTS } from '../data/initialData';
import { CartItem, OrderRecord, Product, ShopSettings } from '../types/bakery';
import {
  createSignedSessionPayload,
  sanitizeExternalUrl,
  sanitizeImageUrl,
  stripDangerousKeys,
  verifySignedSessionPayload,
} from './security';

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
    return stripDangerousKeys(JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

function normalizeImagePath(img: string): string {
  const normalized = img.startsWith('/images/') ? img.slice(1) : img;
  return sanitizeImageUrl(normalized);
}

export function loadProducts(): Product[] {
  const list = safeParse<Product[]>(localStorage.getItem(KEYS.PRODUCTS), INITIAL_PRODUCTS);
  return list.map((p) => ({ ...p, image: normalizeImagePath(p.image) }));
}

export function saveProducts(products: Product[]): void {
  const sanitized = products.map((p) => ({ ...p, image: normalizeImagePath(p.image) }));
  localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(sanitized));
}

const LEGACY_DELIVERY_NOTE =
  'Instant Shop Pickup • Local delivery available across Narayanpur, Kothi, Semri & Fazilnagar';

export function loadSettings(): ShopSettings {
  const parsed = safeParse<Partial<ShopSettings> & { adminPin?: string }>(
    localStorage.getItem(KEYS.SETTINGS),
    {}
  );
  const merged = { ...DEFAULT_SHOP_SETTINGS, ...parsed };
  if (merged.deliveryNote === LEGACY_DELIVERY_NOTE) {
    merged.deliveryNote = DEFAULT_SHOP_SETTINGS.deliveryNote;
  }
  merged.mapsUrl = sanitizeExternalUrl(merged.mapsUrl, DEFAULT_SHOP_SETTINGS.mapsUrl);
  return merged;
}

export function saveSettings(settings: ShopSettings): void {
  const clean: ShopSettings & { adminPin?: string } = {
    ...settings,
    mapsUrl: sanitizeExternalUrl(settings.mapsUrl, DEFAULT_SHOP_SETTINGS.mapsUrl),
  };
  if (clean.adminPinHash) {
    delete clean.adminPin;
  }
  localStorage.setItem(KEYS.SETTINGS, JSON.stringify(clean));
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
  return verifySignedSessionPayload(sessionStorage.getItem(KEYS.ADMIN_AUTH));
}

export function saveAdminSession(isAuthed: boolean): void {
  if (isAuthed) {
    sessionStorage.setItem(KEYS.ADMIN_AUTH, createSignedSessionPayload());
  } else {
    sessionStorage.removeItem(KEYS.ADMIN_AUTH);
  }
}

export function resetCatalogToDefault(currentSettings?: ShopSettings): {
  products: Product[];
  categories: string[];
  settings: ShopSettings;
} {
  const preservedSettings: ShopSettings = {
    ...DEFAULT_SHOP_SETTINGS,
    ...(currentSettings?.adminPinHash
      ? { adminPinHash: currentSettings.adminPinHash, adminPinSalt: currentSettings.adminPinSalt }
      : {}),
  };
  saveProducts(INITIAL_PRODUCTS);
  saveCategories(DEFAULT_CATEGORIES);
  saveSettings(preservedSettings);
  return {
    products: INITIAL_PRODUCTS,
    categories: DEFAULT_CATEGORIES,
    settings: preservedSettings,
  };
}
