import { Clock, ExternalLink, MapPin, MessageCircle, Phone, Star } from 'lucide-react';
import { MAPS_REVIEWS } from '../data/initialData';
import { ShopSettings } from '../types/bakery';
import { sanitizeExternalUrl } from '../utils/security';
import { buildWhatsAppUrl } from '../utils/whatsapp';

interface ShopPresentationSectionProps {
  settings: ShopSettings;
}

export function ShopPresentationSection({ settings }: ShopPresentationSectionProps) {
  const mapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(String(settings.coordinates.lat))},${encodeURIComponent(String(settings.coordinates.lng))}&z=16&output=embed`;
  const safeMapsUrl = sanitizeExternalUrl(settings.mapsUrl);
  const chatUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello ${settings.shopName}! I saw your website and want to know more about today's cakes.`
  );

  return (
    <section
      id="visit-shop"
      className="border-t border-[#EADBC8] bg-[#F7EFE5]/60 px-3.5 py-10 sm:px-6 sm:py-14"
    >
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Heading + Google Trust Strip */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#C86D2D]">
              Trusted Local Bakery • {settings.hindiTitle}
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#2C1810] sm:text-3xl">
              Visit {settings.shopName} in Narayanpur
            </h2>
            <p className="mt-1 max-w-xl text-xs leading-relaxed text-[#5C4033] sm:text-sm">
              {settings.deliveryNote}
            </p>
          </div>
          <a
            href={safeMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 self-start rounded-2xl border border-[#EADBC8] bg-white px-4 py-2.5 text-xs font-bold text-[#2C1810] shadow-xs transition hover:border-[#C86D2D]"
          >
            <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
            <span>
              {settings.rating.toFixed(1)}★ Rated ({settings.reviewCount} Google Reviews)
            </span>
            <ExternalLink className="h-3.5 w-3.5 text-[#8C6D5B]" />
          </a>
        </div>

        {/* Map + Details Grid */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Shop Info Card */}
          <div className="flex flex-col justify-between rounded-3xl border border-[#EADBC8] bg-white p-5 shadow-xs lg:col-span-5">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#F7EFE5] text-[#C86D2D]">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#8C6D5B]">
                    Shop Address
                  </h3>
                  <p className="mt-1 text-sm font-semibold leading-snug text-[#2C1810]">
                    {settings.address}
                  </p>
                  <p className="mt-1 text-xs text-[#7B5E4E]">Plus Code: {settings.plusCode}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#F7EFE5] text-[#C86D2D]">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#8C6D5B]">
                    Opening Hours
                  </h3>
                  <p className="mt-1 text-sm font-semibold text-[#2C1810]">
                    {settings.hoursSummary}
                  </p>
                  <p className="text-xs text-[#7B5E4E]">Monday – Sunday (Open all 7 days)</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#F7EFE5] text-[#C86D2D]">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#8C6D5B]">
                    Call or WhatsApp
                  </h3>
                  <p className="mt-1 text-sm font-bold text-[#2C1810]">{settings.displayPhone}</p>
                  <p className="text-xs text-[#7B5E4E]">
                    Instant order confirmation &amp; custom cake inquiries
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 grid grid-cols-2 gap-2.5">
              <a
                href={safeMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-11 items-center justify-center gap-1.5 rounded-2xl bg-[#2C1810] px-3 text-xs font-bold text-white transition hover:bg-[#4A2C20]"
              >
                <MapPin className="h-4 w-4 text-[#FDE68A]" />
                <span>Get Directions</span>
              </a>
              <a
                href={chatUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-11 items-center justify-center gap-1.5 rounded-2xl bg-emerald-600 px-3 text-xs font-bold text-white transition hover:bg-emerald-700"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp Shop</span>
              </a>
            </div>
          </div>

          {/* Interactive Google Map Embed */}
          <div className="overflow-hidden rounded-3xl border border-[#EADBC8] bg-white shadow-xs lg:col-span-7">
            <iframe
              title="Shakti Bakers Google Map Location"
              src={mapEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-72 w-full border-0 sm:h-80 lg:h-full lg:min-h-[340px]"
            />
          </div>
        </div>

        {/* Customer Highlights from Google Maps */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-[#2C1810]">
              Loved by Customers in Narayanpur &amp; Fazilnagar
            </h3>
            <span className="text-xs font-semibold text-[#8C6D5B]">Google Reviews</span>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar sm:grid sm:grid-cols-2 lg:grid-cols-4">
            {MAPS_REVIEWS.map((review) => (
              <div
                key={review.id}
                className="min-w-[250px] shrink-0 rounded-2xl border border-[#EADBC8] bg-white p-4 shadow-xs sm:min-w-0"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#2C1810]">{review.author}</span>
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-700">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-500" />
                    {review.rating}.0
                  </span>
                </div>
                {review.tag && (
                  <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-[#C86D2D]">
                    {review.tag}
                  </p>
                )}
                <p className="mt-2 text-xs leading-relaxed text-[#5C4033]">
                  &ldquo;{review.text}&rdquo;
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
