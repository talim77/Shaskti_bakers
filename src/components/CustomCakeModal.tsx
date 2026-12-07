import { useState } from 'react';
import { MessageCircle, Sparkles, X } from 'lucide-react';
import { ShopSettings } from '../types/bakery';
import { buildCustomCakeWhatsAppMessage, buildWhatsAppUrl } from '../utils/whatsapp';

interface CustomCakeModalProps {
  open: boolean;
  settings: ShopSettings;
  onClose: () => void;
}

const CUSTOM_WEIGHTS = ['500 g', '1 kg', '1.5 kg', '2 kg', '3 kg', '5 kg+'];
const CUSTOM_FLAVORS = [
  'Chocolate Truffle',
  'Black Forest',
  'Butterscotch Crunch',
  'Pineapple Cream',
  'Red Velvet',
  'Rasmalai / Kaju Fusion',
  'Strawberry / Blueberry',
];
const OCCASIONS = ['Birthday', 'Anniversary', 'Engagement / Wedding', 'Kids Theme Party', 'Baby Shower'];

export function CustomCakeModal({ open, settings, onClose }: CustomCakeModalProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [weightLabel, setWeightLabel] = useState('1 kg');
  const [flavor, setFlavor] = useState('Chocolate Truffle');
  const [dietary, setDietary] = useState<'Eggless' | 'With Egg'>('Eggless');
  const [occasion, setOccasion] = useState('Birthday');
  const [shapeOrTheme, setShapeOrTheme] = useState('Round / Photo Cake');
  const [cakeMessage, setCakeMessage] = useState('');
  const [neededDate, setNeededDate] = useState(new Date().toISOString().split('T')[0]);
  const [extraNotes, setExtraNotes] = useState('');

  if (!open) return null;

  const previewMessage = buildCustomCakeWhatsAppMessage({
    settings,
    customerName,
    customerPhone,
    weightLabel,
    flavor,
    dietary,
    occasion,
    shapeOrTheme,
    cakeMessage,
    neededDate,
    extraNotes,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const url = buildWhatsAppUrl(settings.whatsappNumber, previewMessage);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Custom Cake Enquiry"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-[#FFFBF5] shadow-2xl sm:rounded-3xl">
        <div className="flex items-center justify-between border-b border-[#EADBC8] bg-[#2C1810] px-4 py-3.5 text-white sm:px-5">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[#FDE68A]" />
            <div>
              <h2 className="font-display text-base font-bold">Custom &amp; Theme Cake Booking</h2>
              <p className="text-[11px] text-[#EADBC8]">
                Photo cakes, 2-tier wedding cakes &amp; special flavors
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close custom cake modal"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-bold text-[#2C1810]">Your Name *</label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Priya Singh"
                className="mt-1 w-full rounded-xl border border-[#EADBC8] bg-white px-3 py-2.5 text-sm focus:border-[#C86D2D] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#2C1810]">Mobile Number *</label>
              <input
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="10-digit WhatsApp no."
                className="mt-1 w-full rounded-xl border border-[#EADBC8] bg-white px-3 py-2.5 text-sm focus:border-[#C86D2D] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-[#2C1810]">Select Cake Weight (kg / g)</label>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {CUSTOM_WEIGHTS.map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setWeightLabel(w)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                    weightLabel === w
                      ? 'border-[#C86D2D] bg-[#C86D2D] text-white'
                      : 'border-[#EADBC8] bg-white text-[#4A2C20]'
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-bold text-[#2C1810]">Flavor</label>
              <select
                value={flavor}
                onChange={(e) => setFlavor(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#EADBC8] bg-white px-3 py-2.5 text-sm focus:border-[#C86D2D] focus:outline-none"
              >
                {CUSTOM_FLAVORS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-[#2C1810]">Occasion</label>
              <select
                value={occasion}
                onChange={(e) => setOccasion(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#EADBC8] bg-white px-3 py-2.5 text-sm focus:border-[#C86D2D] focus:outline-none"
              >
                {OCCASIONS.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-bold text-[#2C1810]">Eggless / With Egg</label>
              <div className="mt-1 grid grid-cols-2 gap-1.5">
                {(['Eggless', 'With Egg'] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setDietary(opt)}
                    className={`rounded-xl border py-2 text-xs font-bold ${
                      dietary === opt
                        ? 'border-emerald-700 bg-emerald-50 text-emerald-900'
                        : 'border-[#EADBC8] bg-white text-[#5C4033]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-[#2C1810]">Needed Date</label>
              <input
                type="date"
                value={neededDate}
                onChange={(e) => setNeededDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#EADBC8] bg-white px-3 py-2 text-sm focus:border-[#C86D2D] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-bold text-[#2C1810]">Shape / Theme Style</label>
              <input
                type="text"
                value={shapeOrTheme}
                onChange={(e) => setShapeOrTheme(e.target.value)}
                placeholder="Heart / 2-Tier / Spider-Man / Photo"
                className="mt-1 w-full rounded-xl border border-[#EADBC8] bg-white px-3 py-2.5 text-sm focus:border-[#C86D2D] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#2C1810]">Message on Cake</label>
              <input
                type="text"
                value={cakeMessage}
                onChange={(e) => setCakeMessage(e.target.value)}
                placeholder="e.g. Happy 1st Birthday!"
                className="mt-1 w-full rounded-xl border border-[#EADBC8] bg-white px-3 py-2.5 text-sm focus:border-[#C86D2D] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-[#2C1810]">Design Notes / Color Preference</label>
            <textarea
              rows={2}
              value={extraNotes}
              onChange={(e) => setExtraNotes(e.target.value)}
              placeholder="Pink & gold theme, less sugar cream, extra chocolate garnish..."
              className="mt-1 w-full rounded-xl border border-[#EADBC8] bg-white px-3 py-2 text-sm focus:border-[#C86D2D] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 text-sm font-extrabold text-white shadow-md transition hover:bg-emerald-700 active:scale-[0.98]"
          >
            <MessageCircle className="h-5 w-5" />
            <span>Send Custom Cake Request on WhatsApp</span>
          </button>
        </form>
      </div>
    </div>
  );
}
