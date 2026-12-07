import { CartItem, OrderRecord, OrderType, ShopSettings } from '../types/bakery';

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function cleanWhatsAppDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10) {
    return `91${digits}`;
  }
  if (digits.startsWith('0') && digits.length === 11) {
    return `91${digits.slice(1)}`;
  }
  return digits;
}

export function generateOrderId(): string {
  const now = new Date();
  const y = String(now.getFullYear()).slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(100 + Math.random() * 900);
  return `SB-${y}${m}${d}-${rand}`;
}

function encodeWhatsAppText(text: string): string {
  return encodeURIComponent(text).replace(
    /[!'()*]/g,
    (ch) => `%${ch.charCodeAt(0).toString(16).toUpperCase()}`
  );
}

export function getProductShareUrl(productId: string): string {
  const shortId = productId.startsWith('prod-') ? productId.slice(5) : productId;
  if (typeof window === 'undefined') {
    return `?i=${encodeURIComponent(shortId)}`;
  }
  const url = new URL(window.location.href);
  url.search = `?i=${encodeURIComponent(shortId)}`;
  url.hash = '';
  return url.toString();
}

export interface BuildWhatsAppOrderParams {
  orderId: string;
  customerName: string;
  customerPhone: string;
  orderType: OrderType;
  deliveryDate: string;
  deliverySlot: string;
  address: string;
  notes: string;
  items: CartItem[];
  subtotal: number;
  settings: ShopSettings;
}

export function buildOrderWhatsAppMessage(params: BuildWhatsAppOrderParams): string {
  const {
    orderId,
    customerName,
    customerPhone,
    orderType,
    deliveryDate,
    deliverySlot,
    address,
    notes,
    items,
    subtotal,
    settings,
  } = params;

  const formattedDate = deliveryDate
    ? new Date(`${deliveryDate}T00:00:00`).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : 'Today';

  const lines: string[] = [
    `*NEW ORDER - ${settings.shopName.toUpperCase()}*`,
    `Order ID: #${orderId}`,
    `Name: ${customerName.trim()} (${customerPhone.trim()})`,
    `Type: ${orderType === 'delivery' ? 'Home Delivery' : 'Self Pickup'} | ${formattedDate} | ${deliverySlot || 'ASAP'}`,
  ];

  if (orderType === 'delivery' && address.trim()) {
    lines.push(`Address: ${address.trim()}`);
  }

  lines.push('', `*Items (${items.reduce((sum, i) => sum + i.quantity, 0)}):*`);

  items.forEach((item, index) => {
    const lineTotal = item.unitPrice * item.quantity;
    const itemLink = getProductShareUrl(item.productId);
    const details = [item.weightLabel, item.selectedFlavor, item.selectedEggOption]
      .filter(Boolean)
      .join(' | ');
    lines.push(`${index + 1}. *${item.productName}*`);
    lines.push(`   ${details}`);
    if (item.cakeMessage.trim()) {
      lines.push(`   Message: "${item.cakeMessage.trim()}"`);
    }
    lines.push(`   Qty: ${item.quantity} x ${formatINR(item.unitPrice)} = *${formatINR(lineTotal)}*`);
    lines.push(`   Link: ${itemLink}`);
  });

  lines.push('', `*Total: ${formatINR(subtotal)}*`);

  if (notes.trim()) {
    lines.push(`Note: ${notes.trim()}`);
  }

  lines.push('_Please confirm order availability._');

  return lines.join('\n');
}

export function buildWhatsAppUrl(phoneNumber: string, message: string): string {
  const cleanPhone = cleanWhatsAppDigits(phoneNumber);
  return `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeWhatsAppText(message)}`;
}

export function buildWhatsAppWebUrl(phoneNumber: string, message: string): string {
  const cleanPhone = cleanWhatsAppDigits(phoneNumber);
  return `https://web.whatsapp.com/send?phone=${cleanPhone}&text=${encodeWhatsAppText(message)}`;
}

export function buildCustomCakeWhatsAppMessage(params: {
  settings: ShopSettings;
  customerName: string;
  customerPhone: string;
  weightLabel: string;
  flavor: string;
  dietary: 'Eggless' | 'With Egg';
  occasion: string;
  shapeOrTheme: string;
  cakeMessage: string;
  neededDate: string;
  extraNotes: string;
}): string {
  const lines = [
    `*CUSTOM CAKE ENQUIRY - ${params.settings.shopName.toUpperCase()}*`,
    `Customer: ${params.customerName || 'Customer'} (${params.customerPhone || 'No phone'})`,
    `Date: ${params.neededDate || 'Flexible'}`,
    '',
    `Weight: ${params.weightLabel} | ${params.flavor} | ${params.dietary}`,
    `Occasion: ${params.occasion} | Style: ${params.shapeOrTheme}`,
    params.cakeMessage ? `Cake Message: "${params.cakeMessage}"` : '',
    params.extraNotes ? `Details: ${params.extraNotes}` : '',
    '_Please share price & availability._',
  ].filter(Boolean);

  return lines.join('\n');
}

export function buildStatusUpdateWhatsAppUrl(order: OrderRecord, settings: ShopSettings): string {
  const text = [
    `Hello *${order.customerName}*,`,
    `Update from *${settings.shopName}* for Order *#${order.id}*:`,
    `Status: *${order.status}* | Total: *${formatINR(order.subtotal)}*`,
    order.orderType === 'pickup'
      ? `Pickup: ${settings.address}`
      : `Delivery: ${order.address}`,
    `Thank you for choosing ${settings.shopName}!`,
  ].join('\n');

  return buildWhatsAppUrl(order.customerPhone, text);
}
