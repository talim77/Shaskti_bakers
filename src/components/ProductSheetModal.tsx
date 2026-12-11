import { useEffect, useState } from 'react';
import { Check, Clock, MessageSquareHeart, Minus, Plus, ShoppingBag, Sparkles, X } from 'lucide-react';
import { CartItem, Product } from '../types/bakery';
import { sanitizeImageUrl } from '../utils/security';
import { formatINR } from '../utils/whatsapp';

interface ProductSheetModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (item: Omit<CartItem, 'cartItemId'>, openCheckoutImmediately: boolean) => void;
}

const QUICK_CAKE_MESSAGES = [
  'Happy Birthday!',
  'Happy Anniversary!',
  'Best Wishes!',
  'Congratulations!',
];

export function ProductSheetModal({ product, onClose, onAddToCart }: ProductSheetModalProps) {
  const [selectedWeightId, setSelectedWeightId] = useState<string>('');
  const [selectedFlavor, setSelectedFlavor] = useState<string>('');
  const [selectedEggOption, setSelectedEggOption] = useState<'Eggless' | 'With Egg'>('Eggless');
  const [cakeMessage, setCakeMessage] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);

  useEffect(() => {
    if (!product) return;
    setSelectedWeightId(product.weights[0]?.id ?? '');
    setSelectedFlavor(product.flavors[0] ?? 'Classic');
    setSelectedEggOption(product.dietary === 'egg' ? 'With Egg' : 'Eggless');
    setCakeMessage('');
    setQuantity(1);
  }, [product]);

  if (!product) return null;

  const activeWeight =
    product.weights.find((w) => w.id === selectedWeightId) ?? product.weights[0];
  const unitPrice = activeWeight?.price ?? 0;
  const totalPrice = unitPrice * quantity;

  const handleConfirm = (openCheckout: boolean) => {
    if (!activeWeight) return;
    onAddToCart(
      {
        productId: product.id,
        productName: product.name,
        category: product.category,
        image: product.image,
        weightId: activeWeight.id,
        weightLabel: activeWeight.label,
        unitPrice,
        selectedFlavor,
        selectedEggOption,
        cakeMessage: product.allowCustomMessage ? cakeMessage.trim() : '',
        quantity,
      },
      openCheckout
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Customize ${product.name}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-[#FFFBF5] shadow-2xl sm:rounded-3xl">
        {/* Top Hero Image */}
        <div className="relative h-48 w-full shrink-0 bg-[#F7EFE5] sm:h-56">
          <img
            src={sanitizeImageUrl(product.image)}
            alt={product.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#2C1810]/80 via-transparent to-black/25" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close product modal"
            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-[#2C1810] shadow-md transition hover:bg-white"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="absolute inset-x-4 bottom-3 text-white">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
              <span className="rounded-full bg-[#C86D2D] px-2.5 py-0.5">{product.category}</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-black/50 px-2.5 py-0.5 backdrop-blur-xs">
                <Clock className="h-3 w-3 text-[#FDE68A]" />
                {product.prepTime}
              </span>
              {product.shape && product.shape !== 'Standard' && (
                <span className="rounded-full bg-black/50 px-2.5 py-0.5 backdrop-blur-xs">
                  {product.shape} Shape
                </span>
              )}
            </div>
            <h2 className="mt-1 font-display text-xl font-bold leading-tight">
              {product.name}
            </h2>
            {product.hindiName && (
              <p className="text-xs text-[#FDE68A]">{product.hindiName}</p>
            )}
          </div>
        </div>

        {/* Scrollable Configurator Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-5">
          <p className="text-xs leading-relaxed text-[#5C4033] sm:text-sm">
            {product.description}
          </p>

          {product.ingredients && (
            <div className="rounded-2xl border border-[#EADBC8] bg-[#F7EFE5]/70 px-3.5 py-2.5 text-xs text-[#5C4033]">
              <span className="font-bold text-[#2C1810]">Crafted with: </span>
              {product.ingredients}
            </div>
          )}

          {/* 1. Weight / Pack Selector */}
          <div>
            <div className="flex items-center justify-between">
              <label className="text-xs font-extrabold uppercase tracking-wider text-[#2C1810]">
                1. Choose Weight / Pack Size
              </label>
              <span className="text-[11px] font-semibold text-[#C86D2D]">Required</span>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {product.weights.map((w) => {
                const selected = w.id === activeWeight?.id;
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => setSelectedWeightId(w.id)}
                    className={`flex flex-col rounded-2xl border p-3 text-left transition ${
                      selected
                        ? 'border-[#C86D2D] bg-[#C86D2D]/10 ring-2 ring-[#C86D2D]/25'
                        : 'border-[#EADBC8] bg-white hover:border-[#C86D2D]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-extrabold text-[#2C1810]">{w.label}</span>
                      {selected && (
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#C86D2D] text-white">
                          <Check className="h-3 w-3" />
                        </span>
                      )}
                    </div>
                    <div className="mt-1 flex items-baseline gap-1.5">
                      <span className="text-base font-extrabold text-[#C86D2D]">
                        {formatINR(w.price)}
                      </span>
                      {w.originalPrice && w.originalPrice > w.price && (
                        <span className="text-xs text-[#9C8272] line-through">
                          {formatINR(w.originalPrice)}
                        </span>
                      )}
                    </div>
                    {w.serves && (
                      <span className="mt-0.5 text-[11px] font-medium text-[#7B5E4E]">
                        {w.serves}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Flavor Selector */}
          {product.flavors.length > 0 && (
            <div>
              <label className="text-xs font-extrabold uppercase tracking-wider text-[#2C1810]">
                2. Select Flavor / Variant
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.flavors.map((flavor) => {
                  const selected = flavor === selectedFlavor;
                  return (
                    <button
                      key={flavor}
                      type="button"
                      onClick={() => setSelectedFlavor(flavor)}
                      className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                        selected
                          ? 'border-[#2C1810] bg-[#2C1810] text-white shadow-xs'
                          : 'border-[#EADBC8] bg-white text-[#4A2C20] hover:bg-[#F7EFE5]'
                      }`}
                    >
                      {flavor}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. Dietary Option */}
          <div>
            <label className="text-xs font-extrabold uppercase tracking-wider text-[#2C1810]">
              3. Eggless / Egg Preference
            </label>
            {product.dietary === 'both' ? (
              <div className="mt-2 grid grid-cols-2 gap-2">
                {(['Eggless', 'With Egg'] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSelectedEggOption(opt)}
                    className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-bold transition ${
                      selectedEggOption === opt
                        ? 'border-emerald-700 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/20'
                        : 'border-[#EADBC8] bg-white text-[#5C4033]'
                    }`}
                  >
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${
                        opt === 'Eggless' ? 'bg-emerald-600' : 'bg-amber-600'
                      }`}
                    />
                    <span>{opt === 'Eggless' ? '100% Eggless' : 'With Egg'}</span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="mt-2 inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-900">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
                <span>
                  {product.dietary === 'eggless'
                    ? '100% Pure Veg / Eggless Preparation'
                    : 'Prepared With Egg'}
                </span>
              </div>
            )}
          </div>

          {/* 4. Custom Message on Cake */}
          {product.allowCustomMessage && (
            <div>
              <label
                htmlFor="cake-message-input"
                className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#2C1810]"
              >
                <MessageSquareHeart className="h-3.5 w-3.5 text-[#C86D2D]" />
                <span>4. {product.customMessageLabel || 'Message on Cake'} (Optional)</span>
              </label>
              <input
                id="cake-message-input"
                type="text"
                maxLength={60}
                value={cakeMessage}
                onChange={(e) => setCakeMessage(e.target.value)}
                placeholder="e.g. Happy Birthday Aarav!"
                className="mt-2 w-full rounded-xl border border-[#EADBC8] bg-white px-3.5 py-2.5 text-sm text-[#2C1810] placeholder:text-[#9C8272] focus:border-[#C86D2D] focus:outline-none"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {QUICK_CAKE_MESSAGES.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setCakeMessage(preset)}
                    className="rounded-lg bg-[#F7EFE5] px-2.5 py-1 text-[11px] font-semibold text-[#5C4033] hover:bg-[#EADBC8]"
                  >
                    + {preset}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity */}
          <div className="flex items-center justify-between rounded-2xl border border-[#EADBC8] bg-white p-3">
            <div>
              <p className="text-xs font-extrabold text-[#2C1810]">Quantity</p>
              <p className="text-[11px] text-[#7B5E4E]">Unit price: {formatINR(unitPrice)}</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#EADBC8] bg-[#FFFBF5] text-[#2C1810] active:scale-95"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-6 text-center text-sm font-extrabold text-[#2C1810]">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#EADBC8] bg-[#FFFBF5] text-[#2C1810] active:scale-95"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Sticky Bottom CTA Footer */}
        <div className="border-t border-[#EADBC8] bg-white p-3.5 sm:p-4">
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handleConfirm(false)}
              className="flex h-12 items-center justify-center gap-1.5 rounded-2xl border-2 border-[#2C1810] bg-white px-3 text-xs font-extrabold text-[#2C1810] transition hover:bg-[#F7EFE5] active:scale-[0.98] sm:text-sm"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Add • {formatINR(totalPrice)}</span>
            </button>

            <button
              type="button"
              onClick={() => handleConfirm(true)}
              className="flex h-12 items-center justify-center gap-1.5 rounded-2xl bg-[#C86D2D] px-3 text-xs font-extrabold text-white shadow-md transition hover:bg-[#B25C21] active:scale-[0.98] sm:text-sm"
            >
              <Sparkles className="h-4 w-4" />
              <span>Book Now →</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
