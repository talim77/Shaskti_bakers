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

export function getProductShareUrl(productId: string): string {
  if (typeof window === 'undefined') {
    return `?item=${encodeURIComponent(productId)}`;
  }
  const url = new URL(window.location.href);
  url.search = `?item=${encodeURIComponent(productId)}`;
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
    : 'Today / As Soon As Possible';

  const bookedTime = new Date().toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const lines: string[] = [
    `*NEW ORDER - ${settings.shopName.toUpperCase()}*`,
    `*Order ID:* #${orderId}`,
    `*Booked At:* ${bookedTime}`,
    '',
    `*Customer Details:*`,
    `- *Name:* ${customerName.trim()}`,
    `- *Mobile:* ${customerPhone.trim()}`,
    `- *Order Type:* ${orderType === 'delivery' ? 'Home Delivery' : 'Self Pickup at Shop'}`,
    `- *Preferred Date:* ${formattedDate}`,
    `- *Time Slot:* ${deliverySlot || 'Anytime (7 AM - 9 PM)'}`,
  ];

  if (orderType === 'delivery' && address.trim()) {
    lines.push(`- *Delivery Address:* ${address.trim()}`);
  }

  lines.push('', `*Order Items (${items.reduce((sum, i) => sum + i.quantity, 0)}):*`);

  items.forEach((item, index) => {
    const lineTotal = item.unitPrice * item.quantity;
    const itemLink = getProductShareUrl(item.productId);
    lines.push(`${index + 1}. *${item.productName}*`);
    lines.push(`   - Weight / Pack: ${item.weightLabel}`);
    if (item.selectedFlavor) {
      lines.push(`   - Flavor / Variant: ${item.selectedFlavor}`);
    }
    lines.push(`   - Preference: ${item.selectedEggOption}`);
    if (item.cakeMessage.trim()) {
      lines.push(`   - Cake Message: "${item.cakeMessage.trim()}"`);
    }
    lines.push(`   - Qty: ${item.quantity} x ${formatINR(item.unitPrice)} = *${formatINR(lineTotal)}*`);
    lines.push(`   - Item Link: ${itemLink}`);
  });

  lines.push('', `*Bill Summary:*`);
  lines.push(`- *Estimated Total:* ${formatINR(subtotal)}`);

  if (notes.trim()) {
    lines.push(`- *Special Request:* ${notes.trim()}`);
  }

  lines.push(
    '',
    `*Shop:* ${settings.shopName}, ${settings.address}`,
    `_Please confirm my order availability._`
  );

  return lines.join('\n');
}

export function buildWhatsAppUrl(phoneNumber: string, message: string): string {
  const cleanPhone = cleanWhatsAppDigits(phoneNumber);
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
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
    '',
    `*Customer:* ${params.customerName || 'Customer'}`,
    `*Phone:* ${params.customerPhone || 'Not provided'}`,
    `*Needed Date:* ${params.neededDate || 'Flexible'}`,
    '',
    `*Cake Specifications:*`,
    `- *Weight:* ${params.weightLabel}`,
    `- *Flavor:* ${params.flavor}`,
    `- *Type:* ${params.dietary}`,
    `- *Occasion:* ${params.occasion}`,
    `- *Shape / Theme:* ${params.shapeOrTheme}`,
    params.cakeMessage ? `- *Message on Cake:* "${params.cakeMessage}"` : '',
    params.extraNotes ? `- *Extra Details:* ${params.extraNotes}` : '',
    '',
    `_Please share price estimate & availability._`,
  ].filter(Boolean);

  return lines.join('\n');
}

export function buildStatusUpdateWhatsAppUrl(order: OrderRecord, settings: ShopSettings): string {
  const text = [
    `Hello *${order.customerName}*,`,
    `Update from *${settings.shopName}* for your Order *#${order.id}*:`,
    `- *Current Status:* ${order.status}`,
    `- *Order Total:* ${formatINR(order.subtotal)}`,
    order.orderType === 'pickup'
      ? `- *Pickup Address:* ${settings.address}`
      : `- *Delivery Address:* ${order.address}`,
    '',
    `Thank you for choosing ${settings.shopName}!`,
  ].join('\n');

  return buildWhatsAppUrl(order.customerPhone, text);
}
