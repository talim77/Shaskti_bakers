import { useState } from 'react';
import {
  CheckCircle2,
  Copy,
  ExternalLink,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Store,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { CartItem, OrderRecord, OrderType, ShopSettings } from '../types/bakery';
import {
  buildOrderWhatsAppMessage,
  buildWhatsAppUrl,
  buildWhatsAppWebUrl,
  formatINR,
  generateOrderId,
} from '../utils/whatsapp';

interface CartCheckoutDrawerProps {
  open: boolean;
  cart: CartItem[];
  settings: ShopSettings;
  onClose: () => void;
  onUpdateQty: (cartItemId: string, delta: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onOrderBooked: (order: OrderRecord) => void;
}

const TIME_SLOTS = [
  'ASAP (1-2 hrs)',
  'Morning (9 AM - 12 PM)',
  'Afternoon (12 PM - 4 PM)',
  'Evening (4 PM - 7 PM)',
  'Night (7 PM - 9 PM)',
];

export function CartCheckoutDrawer({
  open,
  cart,
  settings,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onOrderBooked,
}: CartCheckoutDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [orderType, setOrderType] = useState<OrderType>('pickup');
  const [deliveryDate, setDeliveryDate] = useState(new Date().toISOString().split('T')[0]);
  const [deliverySlot, setDeliverySlot] = useState(TIME_SLOTS[0]);
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [bookedOrder, setBookedOrder] = useState<{
    order: OrderRecord;
    whatsappUrl: string;
    whatsappWebUrl: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const homeDeliveryEnabled = Boolean(settings.homeDeliveryEnabled);
  const effectiveOrderType: OrderType = homeDeliveryEnabled ? orderType : 'pickup';

  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleClose = () => {
    setBookedOrder(null);
    setErrorMsg('');
    setCopied(false);
    onClose();
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (cart.length === 0) {
      setErrorMsg('Please add at least one cake or bakery item first.');
      return;
    }

    const cleanName = customerName.trim();
    const digitsPhone = customerPhone.replace(/\D/g, '');
    if (!cleanName) {
      setErrorMsg('Please enter your name.');
      return;
    }
    if (digitsPhone.length < 10) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (effectiveOrderType === 'delivery' && !address.trim()) {
      setErrorMsg('Please enter your delivery address or nearby landmark.');
      return;
    }

    const orderId = generateOrderId();
    const whatsappText = buildOrderWhatsAppMessage({
      orderId,
      customerName: cleanName,
      customerPhone: customerPhone.trim(),
      orderType: effectiveOrderType,
      deliveryDate,
      deliverySlot,
      address,
      notes,
      items: cart,
      subtotal,
      settings,
    });

    const newOrder: OrderRecord = {
      id: orderId,
      createdAt: new Date().toISOString(),
      customerName: cleanName,
      customerPhone: customerPhone.trim(),
      orderType: effectiveOrderType,
      deliveryDate,
      deliverySlot,
      address:
        effectiveOrderType === 'delivery' ? address.trim() : 'Self Pickup at Shakti Bakers',
      notes: notes.trim(),
      items: [...cart],
      subtotal,
      status: 'Sent to WhatsApp',
      whatsappText,
    };

    const whatsappUrl = buildWhatsAppUrl(settings.whatsappNumber, whatsappText);
    const whatsappWebUrl = buildWhatsAppWebUrl(settings.whatsappNumber, whatsappText);

    // Auto-copy message to clipboard as an instant fallback if desktop app drops prefilled text
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(whatsappText)
        .then(() => setCopied(true))
        .catch(() => {});
    }

    onOrderBooked(newOrder);
    setBookedOrder({ order: newOrder, whatsappUrl, whatsappWebUrl });

    // Open WhatsApp chat with prefilled order text ready for the customer to press Send
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  const handleCopyText = async () => {
    if (!bookedOrder) return;
    try {
      await navigator.clipboard.writeText(bookedOrder.order.whatsappText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-end bg-black/60 backdrop-blur-xs sm:items-stretch"
      role="dialog"
      aria-modal="true"
      aria-label="Order Bag and WhatsApp Checkout"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="flex h-[93dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-[#FFFBF5] shadow-2xl sm:h-full sm:max-w-md sm:rounded-none">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-[#EADBC8] bg-[#2C1810] px-4 py-3.5 text-white">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#FDE68A]" />
            <div>
              <h2 className="font-display text-base font-bold">
                {bookedOrder ? 'Order Ready on WhatsApp!' : `Your Order Bag (${totalCount})`}
              </h2>
              <p className="text-[11px] text-[#EADBC8]">
                {bookedOrder
                  ? `Order #${bookedOrder.order.id} • Just press Send in WhatsApp`
                  : `${settings.shopName} • Instant WhatsApp Booking`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close order drawer"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Success Screen after booking */}
        {bookedOrder ? (
          <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
            <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-4 text-center">
              <CheckCircle2 className="mx-auto h-11 w-11 text-emerald-600" />
              <h3 className="mt-2 font-display text-lg font-bold text-emerald-950">
                WhatsApp Message Prepared!
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-emerald-800">
                All your cake weights, flavors, message &amp; contact details are pre-filled
                for <strong>{settings.shopName} ({settings.displayPhone})</strong>. Just click{' '}
                <strong>Send</strong> inside WhatsApp!
              </p>
            </div>

            <div className="space-y-2">
              <a
                href={bookedOrder.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 text-sm font-extrabold text-white shadow-md transition hover:bg-emerald-700"
              >
                <MessageCircle className="h-5 w-5" />
                <span>Open WhatsApp App &amp; Send</span>
                <ExternalLink className="h-4 w-4" />
              </a>

              <a
                href={bookedOrder.whatsappWebUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl border-2 border-emerald-600 bg-white text-xs font-extrabold text-emerald-800 transition hover:bg-emerald-50"
              >
                <ExternalLink className="h-4 w-4" />
                <span>Open in WhatsApp Web (PC Recommended)</span>
              </a>

              <p className="text-center text-[11px] font-medium text-[#6B4F3F]">
                {copied
                  ? 'Order text auto-copied! If WhatsApp App opens without text, use WhatsApp Web above or press Ctrl+V / Paste.'
                  : 'If WhatsApp App opens without prefilled text on PC, use "Open in WhatsApp Web" or Copy Text below.'}
              </p>
            </div>

            <div className="rounded-2xl border border-[#EADBC8] bg-white p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#2C1810]">
                  Pre-filled Message Preview
                </span>
                <button
                  type="button"
                  onClick={handleCopyText}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#F7EFE5] px-2.5 py-1 text-[11px] font-bold text-[#4A2C20] hover:bg-[#EADBC8]"
                >
                  <Copy className="h-3 w-3" />
                  <span>{copied ? 'Copied!' : 'Copy Text'}</span>
                </button>
              </div>
              <pre className="mt-2 max-h-60 overflow-y-auto whitespace-pre-wrap rounded-xl bg-[#FFFBF5] p-3 font-sans text-xs leading-relaxed text-[#4A2C20]">
                {bookedOrder.order.whatsappText}
              </pre>
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="w-full rounded-2xl border border-[#EADBC8] bg-white py-3 text-xs font-bold text-[#2C1810] hover:bg-[#F7EFE5]"
            >
              Back to Menu
            </button>
          </div>
        ) : cart.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-[#F7EFE5] text-[#C86D2D]">
              <ShoppingBag className="h-8 w-8" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-[#2C1810]">
              Your Order Bag is Empty
            </h3>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#6B4F3F]">
              Pick a birthday cake, select kg/gram weight &amp; flavor, and your order will
              be formatted cleanly for WhatsApp.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="mt-5 rounded-2xl bg-[#2C1810] px-6 py-3 text-xs font-bold text-white"
            >
              Browse Cakes &amp; Bakery Items
            </button>
          </div>
        ) : (
          <form onSubmit={handlePlaceOrder} className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 space-y-5 overflow-y-auto p-4">
              {/* Items List */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#2C1810]">
                  Selected Items
                </h3>
                {cart.map((item) => (
                  <div
                    key={item.cartItemId}
                    className="flex gap-3 rounded-2xl border border-[#EADBC8] bg-white p-3"
                  >
                    <img
                      src={item.image}
                      alt={item.productName}
                      className="h-16 w-16 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="truncate text-sm font-bold text-[#2C1810]">
                          {item.productName}
                        </h4>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.cartItemId)}
                          aria-label={`Remove ${item.productName}`}
                          className="text-[#9C8272] hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="text-[11px] font-semibold text-[#C86D2D]">
                        {item.weightLabel} • {item.selectedFlavor} • {item.selectedEggOption}
                      </p>
                      {item.cakeMessage && (
                        <p className="mt-0.5 truncate text-[11px] italic text-[#5C4033]">
                          Cake msg: &ldquo;{item.cakeMessage}&rdquo;
                        </p>
                      )}
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-sm font-extrabold text-[#2C1810]">
                          {formatINR(item.unitPrice * item.quantity)}
                        </span>
                        <div className="flex items-center gap-2 rounded-xl border border-[#EADBC8] bg-[#FFFBF5] px-1.5 py-0.5">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.cartItemId, -1)}
                            className="p-1 text-[#2C1810]"
                            aria-label="Decrease item quantity"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-4 text-center text-xs font-bold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.cartItemId, 1)}
                            className="p-1 text-[#2C1810]"
                            aria-label="Increase item quantity"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Customer & Pickup/Delivery Form */}
              <div className="space-y-3 rounded-2xl border border-[#EADBC8] bg-white p-3.5">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#2C1810]">
                  Booking Details
                </h3>

                {/* Order Type */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setOrderType('pickup')}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold transition ${
                      effectiveOrderType === 'pickup'
                        ? 'border-[#2C1810] bg-[#2C1810] text-white'
                        : 'border-[#EADBC8] bg-[#FFFBF5] text-[#4A2C20]'
                    }`}
                  >
                    <Store className="h-3.5 w-3.5" />
                    <span>Self Pickup</span>
                  </button>
                  <button
                    type="button"
                    disabled={!homeDeliveryEnabled}
                    onClick={() => {
                      if (homeDeliveryEnabled) setOrderType('delivery');
                    }}
                    className={`relative flex flex-col items-center justify-center rounded-xl border py-2 text-xs font-bold transition ${
                      !homeDeliveryEnabled
                        ? 'cursor-not-allowed border-stone-200 bg-stone-100 text-stone-500'
                        : effectiveOrderType === 'delivery'
                          ? 'border-[#2C1810] bg-[#2C1810] text-white'
                          : 'border-[#EADBC8] bg-[#FFFBF5] text-[#4A2C20]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Truck className="h-3.5 w-3.5" />
                      <span>Home Delivery</span>
                    </span>
                    {!homeDeliveryEnabled && (
                      <span className="mt-0.5 rounded-full bg-amber-100 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-amber-800">
                        Coming Soon
                      </span>
                    )}
                  </button>
                </div>

                {effectiveOrderType === 'pickup' && (
                  <div className="flex items-start gap-2 rounded-xl bg-[#F7EFE5] p-2.5 text-[11px] text-[#5C4033]">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C86D2D]" />
                    <span>
                      <strong>Self Pickup Only:</strong> {settings.address}
                      {!homeDeliveryEnabled && (
                        <span className="mt-0.5 block text-[10px] font-semibold text-[#8C4A1C]">
                          Home Delivery is Coming Soon — currently available for Self Pickup.
                        </span>
                      )}
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <label className="text-[11px] font-bold text-[#2C1810]">
                      Customer Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Your full name"
                      className="mt-1 w-full rounded-xl border border-[#EADBC8] bg-[#FFFBF5] px-3 py-2 text-sm focus:border-[#C86D2D] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-[#2C1810]">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="e.g. 9876543210"
                      className="mt-1 w-full rounded-xl border border-[#EADBC8] bg-[#FFFBF5] px-3 py-2 text-sm focus:border-[#C86D2D] focus:outline-none"
                    />
                  </div>
                </div>

                {effectiveOrderType === 'delivery' && (
                  <div>
                    <label className="text-[11px] font-bold text-[#2C1810]">
                      Delivery Address &amp; Landmark *
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Village / Mohalla, landmark, Fazilnagar / Narayanpur / Semri..."
                      className="mt-1 w-full rounded-xl border border-[#EADBC8] bg-[#FFFBF5] px-3 py-2 text-sm focus:border-[#C86D2D] focus:outline-none"
                    />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[11px] font-bold text-[#2C1810]">Date</label>
                    <input
                      type="date"
                      value={deliveryDate}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#EADBC8] bg-[#FFFBF5] px-2.5 py-2 text-xs focus:border-[#C86D2D] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-[#2C1810]">Time Slot</label>
                    <select
                      value={deliverySlot}
                      onChange={(e) => setDeliverySlot(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#EADBC8] bg-[#FFFBF5] px-2.5 py-2 text-xs focus:border-[#C86D2D] focus:outline-none"
                    >
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-[#2C1810]">
                    Special Instructions (Optional)
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Add extra candle, knife, call on arrival"
                    className="mt-1 w-full rounded-xl border border-[#EADBC8] bg-[#FFFBF5] px-3 py-2 text-sm focus:border-[#C86D2D] focus:outline-none"
                  />
                </div>
              </div>

              {errorMsg && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                  {errorMsg}
                </div>
              )}
            </div>

            {/* Sticky WhatsApp Submit Footer */}
            <div className="border-t border-[#EADBC8] bg-white p-4 shadow-lg">
              <div className="mb-2.5 flex items-center justify-between text-sm">
                <span className="font-semibold text-[#5C4033]">Estimated Total</span>
                <span className="text-lg font-extrabold text-[#2C1810]">
                  {formatINR(subtotal)}
                </span>
              </div>
              <button
                type="submit"
                className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 text-sm font-extrabold text-white shadow-md transition hover:bg-emerald-700 active:scale-[0.98]"
              >
                <MessageCircle className="h-5 w-5" />
                <span>Book Order via WhatsApp</span>
              </button>
              <p className="mt-1.5 text-center text-[10px] text-[#7B5E4E]">
                Opens WhatsApp chat with Shakti Bakers pre-filled — just press Send!
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
