import { MapPin, ShieldCheck, ShoppingBag, Sparkles, UtensilsCrossed } from 'lucide-react';
import { formatINR } from '../utils/whatsapp';

interface MobileBottomBarProps {
  cartCount: number;
  cartTotal: number;
  isAdminView: boolean;
  onOpenCart: () => void;
  onScrollMenu: () => void;
  onOpenCustomCake: () => void;
  onScrollVisit: () => void;
  onToggleAdmin: (admin: boolean) => void;
}

export function MobileBottomBar({
  cartCount,
  cartTotal,
  isAdminView,
  onOpenCart,
  onScrollMenu,
  onOpenCustomCake,
  onScrollVisit,
  onToggleAdmin,
}: MobileBottomBarProps) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 md:hidden">
      {/* Floating Cart Summary Pill when items exist */}
      {!isAdminView && cartCount > 0 && (
        <div className="px-3 pb-2">
          <button
            type="button"
            onClick={onOpenCart}
            className="flex w-full items-center justify-between rounded-2xl bg-emerald-600 px-4 py-3 text-white shadow-xl transition active:scale-[0.98]"
          >
            <div className="flex items-center gap-2.5 text-left">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/20">
                <ShoppingBag className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-extrabold">
                  {cartCount} {cartCount === 1 ? 'Item' : 'Items'} • {formatINR(cartTotal)}
                </p>
                <p className="text-[10px] text-emerald-100">Tap to review &amp; send on WhatsApp</p>
              </div>
            </div>
            <span className="rounded-xl bg-white px-3 py-1.5 text-xs font-extrabold text-emerald-700">
              Book Now →
            </span>
          </button>
        </div>
      )}

      {/* Thumb-friendly Bottom App Nav */}
      <nav
        aria-label="Mobile navigation"
        className="grid grid-cols-4 border-t border-[#EADBC8] bg-white/95 pb-safe backdrop-blur-md"
      >
        <button
          type="button"
          onClick={() => {
            onToggleAdmin(false);
            onScrollMenu();
          }}
          className={`flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-bold ${
            !isAdminView ? 'text-[#C86D2D]' : 'text-[#6B4F3F]'
          }`}
        >
          <UtensilsCrossed className="h-4 w-4" />
          <span>Menu</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onToggleAdmin(false);
            onOpenCustomCake();
          }}
          className="flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-bold text-[#6B4F3F]"
        >
          <Sparkles className="h-4 w-4" />
          <span>Custom</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onToggleAdmin(false);
            onScrollVisit();
          }}
          className="flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-bold text-[#6B4F3F]"
        >
          <MapPin className="h-4 w-4" />
          <span>Visit</span>
        </button>

        <button
          type="button"
          onClick={() => onToggleAdmin(!isAdminView)}
          className={`flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-bold ${
            isAdminView ? 'text-[#2C1810]' : 'text-[#6B4F3F]'
          }`}
        >
          <ShieldCheck className="h-4 w-4" />
          <span>Admin</span>
        </button>
      </nav>
    </div>
  );
}
