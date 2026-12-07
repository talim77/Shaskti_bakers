import { MapPin, Search, ShieldCheck, ShoppingBag, Store } from 'lucide-react';
import { ShopSettings } from '../types/bakery';

interface HeaderProps {
  settings: ShopSettings;
  cartCount: number;
  isAdminView: boolean;
  onToggleView: (admin: boolean) => void;
  onOpenCart: () => void;
  onToggleSearch: () => void;
  searchOpen: boolean;
}

export function isShopOpenNow(openHour: number, closeHour: number): boolean {
  const hour = new Date().getHours();
  return hour >= openHour && hour < closeHour;
}

export function Header({
  settings,
  cartCount,
  isAdminView,
  onToggleView,
  onOpenCart,
  onToggleSearch,
  searchOpen,
}: HeaderProps) {
  const openNow = isShopOpenNow(settings.openHour, settings.closeHour);

  return (
    <header className="sticky top-0 z-40 border-b border-[#EADBC8]/80 bg-[#FFFBF5]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3.5 sm:px-6">
        {/* Brand Identity */}
        <button
          type="button"
          onClick={() => onToggleView(false)}
          className="flex min-w-0 items-center gap-2.5 text-left"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2C1810] to-[#5C3422] text-[#FDE68A] shadow-sm">
            <span className="font-display text-lg font-bold tracking-tight">S</span>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="truncate font-display text-base font-bold text-[#2C1810] sm:text-lg">
                {settings.shopName}
              </span>
              <span className="hidden text-xs font-medium text-[#8C6D5B] sm:inline">
                • {settings.hindiTitle}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#6B4F3F]">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                  openNow
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    openNow ? 'bg-emerald-600' : 'bg-amber-600'
                  }`}
                />
                {openNow ? 'Open Now' : 'Opens 7 AM'}
              </span>
              <span className="hidden items-center gap-0.5 truncate xs:inline-flex sm:inline-flex">
                <MapPin className="h-3 w-3 shrink-0 text-[#C86D2D]" />
                Narayanpur, UP
              </span>
            </div>
          </div>
        </button>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          {!isAdminView && (
            <button
              type="button"
              onClick={onToggleSearch}
              aria-label="Search cakes and bakery items"
              className={`flex h-9 w-9 items-center justify-center rounded-xl border transition ${
                searchOpen
                  ? 'border-[#C86D2D] bg-[#C86D2D]/10 text-[#C86D2D]'
                  : 'border-[#EADBC8] bg-white text-[#4A2C20] hover:bg-[#F7EFE5]'
              }`}
            >
              <Search className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            onClick={() => onToggleView(!isAdminView)}
            className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-semibold transition sm:px-3 ${
              isAdminView
                ? 'border-[#2C1810] bg-[#2C1810] text-white'
                : 'border-[#EADBC8] bg-white text-[#4A2C20] hover:bg-[#F7EFE5]'
            }`}
          >
            {isAdminView ? (
              <>
                <Store className="h-3.5 w-3.5" />
                <span>Shop View</span>
              </>
            ) : (
              <>
                <ShieldCheck className="h-3.5 w-3.5 text-[#C86D2D]" />
                <span className="hidden xs:inline sm:inline">Owner Admin</span>
                <span className="xs:hidden sm:hidden">Admin</span>
              </>
            )}
          </button>

          {!isAdminView && (
            <button
              type="button"
              onClick={onOpenCart}
              aria-label="Open order bag"
              className="relative inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#C86D2D] px-3 text-xs font-bold text-white shadow-sm transition hover:bg-[#B25C21] active:scale-95"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Order Bag</span>
              {cartCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#2C1810] px-1 text-[11px] font-bold text-[#FDE68A]">
                  {cartCount}
                </span>
              )}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
