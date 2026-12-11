import { Clock, MapPin, Phone, Sparkles, Star, MessageCircle } from 'lucide-react';
import { ShopSettings } from '../types/bakery';
import { sanitizeExternalUrl, sanitizeTelHref } from '../utils/security';
import { buildWhatsAppUrl } from '../utils/whatsapp';

interface HeroSectionProps {
  settings: ShopSettings;
  onExploreMenu: () => void;
  onOpenCustomCake: () => void;
}

export function HeroSection({
  settings,
  onExploreMenu,
  onOpenCustomCake,
}: HeroSectionProps) {
  const quickChatUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello ${settings.shopName}! I would like to enquire about cakes and bakery items.`
  );
  const safeMapsUrl = sanitizeExternalUrl(settings.mapsUrl);
  const safeTelHref = sanitizeTelHref(settings.whatsappNumber);

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#F7EFE5] via-[#FFFBF5] to-[#FFFBF5] px-3.5 pb-6 pt-4 sm:px-6 sm:pb-10 sm:pt-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid items-center gap-5 lg:grid-cols-12 lg:gap-10">
          {/* Mobile-First Visual Banner (appears at top on mobile, right side on desktop) */}
          <div className="relative lg:order-2 lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-[#EADBC8] bg-[#2C1810] shadow-xl">
              <img
                src="images/hero-bakery.jpg"
                alt="Freshly baked celebration cakes at Shakti Bakers"
                className="aspect-[16/10] w-full object-cover object-center sm:aspect-[16/10]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#2C1810]/85 via-[#2C1810]/20 to-transparent" />

              {/* Top Floating Rating Pill */}
              <a
                href={safeMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-[#2C1810] shadow-md backdrop-blur-sm transition hover:bg-white"
              >
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                <span>{settings.rating.toFixed(1)}</span>
                <span className="font-medium text-[#6B4F3F]">
                  ({settings.reviewCount} Google Reviews)
                </span>
              </a>

              {/* Top Right Pure Veg / Eggless Indicator */}
              <div className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-950/85 px-2.5 py-1 text-[11px] font-semibold text-emerald-100 backdrop-blur-sm">
                <span className="flex h-3.5 w-3.5 items-center justify-center rounded-sm border border-emerald-400 bg-white">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                </span>
                Eggless Available
              </div>

              {/* Bottom Caption */}
              <div className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#FDE68A]">
                  {settings.hindiTitle} • Freshly Baked Every Morning
                </p>
                <p className="mt-0.5 text-sm font-medium text-white/95 sm:text-base">
                  Custom Birthday Cakes • Pastries • Party & Dairy Specials
                </p>
              </div>
            </div>
          </div>

          {/* Mobile-First Copy & Direct Ordering CTAs */}
          <div className="lg:order-1 lg:col-span-6">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#EADBC8] bg-white px-3 py-1 text-xs font-semibold text-[#8C4A1C] shadow-xs">
              <Sparkles className="h-3.5 w-3.5 text-[#D97706]" />
              <span>Book Cake in 30 Seconds via WhatsApp</span>
            </div>

            <h1 className="mt-3 font-display text-[28px] font-bold leading-[1.15] tracking-tight text-[#2C1810] sm:text-4xl lg:text-5xl">
              Fresh Celebration Cakes &amp; Bakery Delights in{' '}
              <span className="text-[#C86D2D]">Narayanpur</span>
            </h1>

            <p className="mt-2.5 text-sm leading-relaxed text-[#5C4033] sm:text-base">
              {settings.tagline}. Pick your weight from <strong>250 g to 2+ kg</strong>,
              choose your favorite flavor &amp; cake message, and send your complete order
              directly to our WhatsApp in one tap.
            </p>

            {/* Primary Mobile Thumb-Friendly Actions */}
            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:flex sm:flex-wrap sm:items-center">
              <button
                type="button"
                onClick={onExploreMenu}
                className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#2C1810] px-6 text-sm font-bold text-white shadow-md transition hover:bg-[#4A2C20] active:scale-[0.98]"
              >
                <span>Browse Cakes &amp; Order Now</span>
                <span aria-hidden="true">→</span>
              </button>

              <button
                type="button"
                onClick={onOpenCustomCake}
                className="flex h-12 items-center justify-center gap-2 rounded-2xl border-2 border-[#C86D2D] bg-[#FFFBF5] px-5 text-sm font-bold text-[#C86D2D] transition hover:bg-[#C86D2D]/10 active:scale-[0.98]"
              >
                <Sparkles className="h-4 w-4" />
                <span>Request Custom Cake</span>
              </button>
            </div>

            {/* Quick Info Chips */}
            <div className="mt-4 grid grid-cols-1 gap-2 rounded-2xl border border-[#EADBC8] bg-white p-3 text-xs text-[#4A2C20] shadow-xs sm:grid-cols-3">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 shrink-0 text-[#C86D2D]" />
                <div>
                  <p className="font-bold text-[#2C1810]">7:00 AM – 9:00 PM</p>
                  <p className="text-[11px] text-[#7B5E4E]">Open All 7 Days</p>
                </div>
              </div>

              <a
                href={safeTelHref}
                className="flex items-center gap-2 rounded-xl transition hover:text-[#C86D2D]"
              >
                <Phone className="h-4 w-4 shrink-0 text-[#C86D2D]" />
                <div>
                  <p className="font-bold text-[#2C1810]">{settings.displayPhone}</p>
                  <p className="text-[11px] text-[#7B5E4E]">Tap to Call Shop</p>
                </div>
              </a>

              <a
                href={quickChatUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-xl transition hover:text-emerald-700"
              >
                <MessageCircle className="h-4 w-4 shrink-0 text-emerald-600" />
                <div>
                  <p className="font-bold text-emerald-800">Instant WhatsApp</p>
                  <p className="text-[11px] text-[#7B5E4E]">Direct Owner Chat</p>
                </div>
              </a>
            </div>

            <a
              href={safeMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2.5 inline-flex items-start gap-1.5 text-xs text-[#6B4F3F] hover:text-[#C86D2D]"
            >
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C86D2D]" />
              <span className="underline decoration-[#EADBC8] underline-offset-2">
                {settings.address}
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
