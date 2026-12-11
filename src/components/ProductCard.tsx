import { Clock, Plus, Sparkles, Star } from 'lucide-react';
import { Product } from '../types/bakery';
import { sanitizeImageUrl } from '../utils/security';
import { formatINR } from '../utils/whatsapp';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
}

export function ProductCard({ product, onSelect }: ProductCardProps) {
  const sortedWeights = [...product.weights].sort((a, b) => a.price - b.price);
  const lowestOption = sortedWeights[0];

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-3xl border bg-white transition duration-200 ${
        product.inStock
          ? 'border-[#EADBC8] shadow-sm hover:-translate-y-0.5 hover:border-[#C86D2D]/50 hover:shadow-md'
          : 'border-[#EADBC8]/60 opacity-75'
      }`}
    >
      {/* Image Header */}
      <button
        type="button"
        onClick={() => onSelect(product)}
        disabled={!product.inStock}
        className="relative block aspect-[16/11] w-full overflow-hidden bg-[#F7EFE5] text-left sm:aspect-square"
      >
        <img
          src={sanitizeImageUrl(product.image)}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />

        {/* Veg / Eggless Indicator */}
        <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-white/95 px-2 py-1 text-[10px] font-bold text-[#2C1810] shadow-xs backdrop-blur-xs">
          <span
            className={`flex h-3 w-3 items-center justify-center rounded-[3px] border ${
              product.dietary === 'egg' ? 'border-amber-700' : 'border-emerald-700'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                product.dietary === 'egg' ? 'bg-amber-700' : 'bg-emerald-600'
              }`}
            />
          </span>
          <span>
            {product.dietary === 'eggless'
              ? '100% Eggless'
              : product.dietary === 'both'
                ? 'Eggless / Egg'
                : 'Contains Egg'}
          </span>
        </div>

        {/* Badge */}
        {product.badge && (
          <div className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#2C1810]/90 px-2.5 py-1 text-[10px] font-bold text-[#FDE68A] backdrop-blur-xs">
            <Sparkles className="h-2.5 w-2.5" />
            <span>{product.badge}</span>
          </div>
        )}

        {!product.inStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#2C1810]/65 backdrop-blur-[1px]">
            <span className="rounded-full bg-white px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wide text-[#2C1810]">
              Currently Sold Out
            </span>
          </div>
        )}

        {/* Prep Time & Rating Bottom Strip */}
        <div className="absolute inset-x-3 bottom-2.5 flex items-center justify-between text-[11px] font-semibold text-white">
          <span className="inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 backdrop-blur-xs">
            <Clock className="h-3 w-3 text-[#FDE68A]" />
            {product.prepTime}
          </span>
          {product.rating && (
            <span className="inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 backdrop-blur-xs">
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
              {product.rating.toFixed(1)}
            </span>
          )}
        </div>
      </button>

      {/* Content */}
      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#C86D2D]">
              {product.category}
            </p>
            <h3 className="mt-0.5 font-display text-base font-bold leading-snug text-[#2C1810] sm:text-lg">
              {product.name}
            </h3>
            {product.hindiName && (
              <p className="text-[11px] font-medium text-[#8C6D5B]">{product.hindiName}</p>
            )}
          </div>
        </div>

        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#5C4033]">
          {product.description}
        </p>

        {/* Available Flavors Preview */}
        {product.flavors.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1">
            {product.flavors.slice(0, 3).map((flavor) => (
              <span
                key={flavor}
                className="rounded-lg bg-[#F7EFE5] px-2 py-0.5 text-[10px] font-semibold text-[#5C4033]"
              >
                {flavor}
              </span>
            ))}
            {product.flavors.length > 3 && (
              <span className="rounded-lg bg-[#F7EFE5] px-2 py-0.5 text-[10px] font-semibold text-[#8C6D5B]">
                +{product.flavors.length - 3} more
              </span>
            )}
          </div>
        )}

        {/* Weight & Price Preview Pills */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {product.weights.slice(0, 3).map((w) => (
            <button
              key={w.id}
              type="button"
              disabled={!product.inStock}
              onClick={() => onSelect(product)}
              className="rounded-xl border border-[#EADBC8] bg-[#FFFBF5] px-2.5 py-1 text-[11px] font-bold text-[#2C1810] transition hover:border-[#C86D2D] hover:bg-[#F7EFE5] disabled:cursor-not-allowed"
            >
              {w.label} • <span className="text-[#C86D2D]">{formatINR(w.price)}</span>
            </button>
          ))}
        </div>

        {/* Footer CTA */}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#F7EFE5] pt-3 mt-3.5">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-[#8C6D5B]">
              Starts from
            </p>
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-extrabold text-[#2C1810]">
                {lowestOption ? formatINR(lowestOption.price) : 'Ask Price'}
              </span>
              {lowestOption?.originalPrice && lowestOption.originalPrice > lowestOption.price && (
                <span className="text-xs text-[#9C8272] line-through">
                  {formatINR(lowestOption.originalPrice)}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            disabled={!product.inStock}
            onClick={() => onSelect(product)}
            className="inline-flex h-10 items-center gap-1.5 rounded-2xl bg-[#2C1810] px-4 text-xs font-bold text-white shadow-xs transition hover:bg-[#C86D2D] active:scale-95 disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-500"
          >
            <Plus className="h-4 w-4" />
            <span>{product.inStock ? 'Select & Book' : 'Sold Out'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
