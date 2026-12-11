import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Search, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { AdminPanel } from './components/AdminPanel';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';
import { CustomCakeModal } from './components/CustomCakeModal';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { MobileBottomBar } from './components/MobileBottomBar';
import { ProductCard } from './components/ProductCard';
import { ProductSheetModal } from './components/ProductSheetModal';
import { ShopPresentationSection } from './components/ShopPresentationSection';
import { CartItem, OrderRecord, OrderStatus, Product, ShopSettings } from './types/bakery';
import {
  clearFailedLoginAttempts,
  getLoginLockoutRemainingMs,
  hashPin,
  recordFailedLoginAttempt,
  sanitizeImportedCatalog,
  sanitizeImageUrl,
  timingSafeEqual,
  verifyPinHash,
} from './utils/security';
import {
  loadAdminSession,
  loadCart,
  loadCategories,
  loadOrders,
  loadProducts,
  loadSettings,
  resetCatalogToDefault,
  saveAdminSession,
  saveCart,
  saveCategories,
  saveOrders,
  saveProducts,
  saveSettings,
} from './utils/storage';

type SortOrder = 'featured' | 'price-asc' | 'price-desc';

export function App() {
  const [products, setProducts] = useState<Product[]>(() => loadProducts());
  const [categories, setCategories] = useState<string[]>(() => loadCategories());
  const [settings, setSettings] = useState<ShopSettings>(() => loadSettings());
  const [cart, setCart] = useState<CartItem[]>(() => loadCart());
  const [orders, setOrders] = useState<OrderRecord[]>(() => loadOrders());
  const [isAdminAuthed, setIsAdminAuthed] = useState<boolean>(() => loadAdminSession());

  const [isAdminView, setIsAdminView] = useState<boolean>(() =>
    window.location.hash.toLowerCase().includes('admin')
  );
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [egglessOnly, setEgglessOnly] = useState<boolean>(false);
  const [sortOrder, setSortOrder] = useState<SortOrder>('featured');
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState<boolean>(false);
  const [customCakeOpen, setCustomCakeOpen] = useState<boolean>(false);
  const [toastMsg, setToastMsg] = useState<string>('');

  const menuRef = useRef<HTMLElement>(null);

  useEffect(() => {
    saveProducts(products);
  }, [products]);

  useEffect(() => {
    saveCategories(categories);
  }, [categories]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveCart(cart);
  }, [cart]);

  useEffect(() => {
    saveOrders(orders);
  }, [orders]);

  useEffect(() => {
    const handleHashChange = () => {
      setIsAdminView(window.location.hash.toLowerCase().includes('admin'));
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    const openItemFromUrl = () => {
      const searchParams = new URLSearchParams(window.location.search);
      const itemId = searchParams.get('i') || searchParams.get('item');
      if (!itemId) return;
      const found = products.find(
        (p) => p.id === itemId || p.id === `prod-${itemId}`
      );
      if (found) {
        setIsAdminView(false);
        setSelectedProduct(found);
      } else {
        showToast('Item from link was not found in current menu.');
      }
    };

    openItemFromUrl();
    window.addEventListener('popstate', openItemFromUrl);
    return () => window.removeEventListener('popstate', openItemFromUrl);
  }, [products]);

  const handleCloseProductModal = () => {
    setSelectedProduct(null);
    const searchParams = new URLSearchParams(window.location.search);
    if (searchParams.has('i') || searchParams.has('item')) {
      const url = new URL(window.location.href);
      url.searchParams.delete('i');
      url.searchParams.delete('item');
      window.history.replaceState({}, '', url.toString());
    }
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2500);
  };

  const handleToggleAdminView = (admin: boolean) => {
    setIsAdminView(admin);
    window.location.hash = admin ? '#admin' : '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartTotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cart]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (activeCategory !== 'All' && p.category !== activeCategory) return false;
      if (egglessOnly && p.dietary === 'egg') return false;
      if (q) {
        const hay = `${p.name} ${p.hindiName ?? ''} ${p.category} ${p.description} ${p.flavors.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const getMinPrice = (p: Product) =>
      p.weights.length > 0 ? Math.min(...p.weights.map((w) => w.price)) : 0;

    return [...list].sort((a, b) => {
      if (sortOrder === 'price-asc') return getMinPrice(a) - getMinPrice(b);
      if (sortOrder === 'price-desc') return getMinPrice(b) - getMinPrice(a);
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return 0;
    });
  }, [products, activeCategory, egglessOnly, searchQuery, sortOrder]);

  const handleAddToCart = (
    item: Omit<CartItem, 'cartItemId'>,
    openCheckoutImmediately: boolean
  ) => {
    setCart((prev) => {
      const existing = prev.find(
        (c) =>
          c.productId === item.productId &&
          c.weightId === item.weightId &&
          c.selectedFlavor === item.selectedFlavor &&
          c.selectedEggOption === item.selectedEggOption &&
          c.cakeMessage === item.cakeMessage
      );

      if (existing) {
        return prev.map((c) =>
          c.cartItemId === existing.cartItemId
            ? { ...c, quantity: c.quantity + item.quantity }
            : c
        );
      }

      return [
        ...prev,
        {
          ...item,
          cartItemId: `ci-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        },
      ];
    });

    if (openCheckoutImmediately) {
      setCartOpen(true);
    } else {
      showToast(`${item.productName} (${item.weightLabel}) added to bag!`);
    }
  };

  const handleUpdateQty = (cartItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  const handleOrderBooked = (order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
  };

  // Admin handlers
  const handleAuthenticate = async (pin: string): Promise<{ ok: boolean; error?: string }> => {
    const lockoutMs = getLoginLockoutRemainingMs();
    if (lockoutMs > 0) {
      return {
        ok: false,
        error: `Too many failed attempts. Try again in ${Math.ceil(lockoutMs / 1000)}s.`,
      };
    }

    const cleanPin = pin.trim();
    if (!cleanPin) {
      return { ok: false, error: 'Please enter your Owner PIN.' };
    }

    const legacyPin = (settings as ShopSettings & { adminPin?: string }).adminPin;
    let verified = false;

    if (settings.adminPinHash && settings.adminPinSalt) {
      verified = await verifyPinHash(cleanPin, settings.adminPinHash, settings.adminPinSalt);
    } else if (typeof legacyPin === 'string' && legacyPin.length > 0) {
      verified = timingSafeEqual(cleanPin, legacyPin.trim());
      if (verified) {
        const { hash, salt } = await hashPin(cleanPin);
        setSettings((prev) => {
          const next: ShopSettings & { adminPin?: string } = {
            ...prev,
            adminPinHash: hash,
            adminPinSalt: salt,
          };
          delete next.adminPin;
          return next;
        });
      }
    }

    if (verified) {
      clearFailedLoginAttempts();
      setIsAdminAuthed(true);
      saveAdminSession(true);
      return { ok: true };
    }

    const lockResult = recordFailedLoginAttempt();
    if (lockResult.locked) {
      return {
        ok: false,
        error: `Too many incorrect attempts. Locked for ${lockResult.remainingSeconds}s.`,
      };
    }
    return {
      ok: false,
      error: `Incorrect PIN (${lockResult.attemptsLeft} attempt${lockResult.attemptsLeft === 1 ? '' : 's'} remaining).`,
    };
  };

  const handleSetupPin = async (newPin: string): Promise<{ ok: boolean; error?: string }> => {
    const legacyPin = (settings as ShopSettings & { adminPin?: string }).adminPin;
    if (settings.adminPinHash || legacyPin) {
      return { ok: false, error: 'Owner PIN is already configured.' };
    }
    const cleanPin = newPin.trim();
    if (cleanPin.length < 4 || cleanPin.length > 12) {
      return { ok: false, error: 'Owner PIN must be 4 to 12 characters/digits.' };
    }
    const { hash, salt } = await hashPin(cleanPin);
    setSettings((prev) => ({
      ...prev,
      adminPinHash: hash,
      adminPinSalt: salt,
    }));
    clearFailedLoginAttempts();
    setIsAdminAuthed(true);
    saveAdminSession(true);
    return { ok: true };
  };

  const handleChangePin = async (
    currentPin: string,
    newPin: string
  ): Promise<{ ok: boolean; error?: string }> => {
    const cleanCurrent = currentPin.trim();
    const cleanNew = newPin.trim();

    if (settings.adminPinHash && settings.adminPinSalt) {
      const valid = await verifyPinHash(cleanCurrent, settings.adminPinHash, settings.adminPinSalt);
      if (!valid) {
        return { ok: false, error: 'Current PIN does not match.' };
      }
    }
    if (cleanNew.length < 4 || cleanNew.length > 12) {
      return { ok: false, error: 'New PIN must be 4 to 12 digits/characters.' };
    }

    const { hash, salt } = await hashPin(cleanNew);
    setSettings((prev) => {
      const next: ShopSettings & { adminPin?: string } = {
        ...prev,
        adminPinHash: hash,
        adminPinSalt: salt,
      };
      delete next.adminPin;
      return next;
    });
    return { ok: true };
  };

  const handleLogoutAdmin = () => {
    setIsAdminAuthed(false);
    saveAdminSession(false);
  };

  const handleSaveProduct = (product: Product, newCategory?: string) => {
    const safeProduct: Product = {
      ...product,
      image: sanitizeImageUrl(product.image),
    };
    if (newCategory && !categories.includes(newCategory)) {
      setCategories((prev) => [...prev, newCategory]);
    }
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === safeProduct.id);
      if (exists) {
        return prev.map((p) => (p.id === safeProduct.id ? safeProduct : p));
      }
      return [safeProduct, ...prev];
    });
    showToast(`Saved "${safeProduct.name}" to storefront!`);
  };

  const handleDeleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    showToast('Product removed.');
  };

  const handleDuplicateProduct = (product: Product) => {
    const clone: Product = {
      ...product,
      id: `prod-${Date.now()}`,
      name: `${product.name} (Copy)`,
      createdAt: new Date().toISOString(),
    };
    setProducts((prev) => [clone, ...prev]);
    showToast(`Duplicated "${product.name}".`);
  };

  const handleToggleStock = (productId: string) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, inStock: !p.inStock } : p))
    );
  };

  const handleToggleFeatured = (productId: string) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, featured: !p.featured } : p))
    );
  };

  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
  };

  const handleImportCatalog = (data: unknown) => {
    const sanitized = sanitizeImportedCatalog(data);
    if (Array.isArray(sanitized.products)) setProducts(sanitized.products);
    if (Array.isArray(sanitized.categories)) setCategories(sanitized.categories);
    if (sanitized.settings) {
      setSettings((prev) => ({
        ...prev,
        ...sanitized.settings,
        adminPinHash: prev.adminPinHash,
        adminPinSalt: prev.adminPinSalt,
      }));
    }
  };

  const handleResetDefault = () => {
    const defaults = resetCatalogToDefault(settings);
    setProducts(defaults.products);
    setCategories(defaults.categories);
    setSettings(defaults.settings);
    showToast('Menu reset to default Shakti Bakers catalog.');
  };

  const scrollToMenu = () => {
    menuRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToVisit = () => {
    document.getElementById('visit-shop')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-[#FFFBF5] text-[#2C1810]">
      <Header
        settings={settings}
        cartCount={cartCount}
        isAdminView={isAdminView}
        onToggleView={handleToggleAdminView}
        onOpenCart={() => setCartOpen(true)}
        onToggleSearch={() => setSearchOpen((s) => !s)}
        searchOpen={searchOpen}
      />

      {/* Expandable Search Bar */}
      {!isAdminView && searchOpen && (
        <div className="border-b border-[#EADBC8] bg-white px-3.5 py-2.5 sm:px-6">
          <div className="mx-auto flex max-w-7xl items-center gap-2">
            <Search className="h-4 w-4 text-[#8C6D5B]" />
            <input
              type="text"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search chocolate cake, pineapple, pastries, dahi..."
              className="flex-1 bg-transparent text-sm text-[#2C1810] placeholder:text-[#9C8272] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="rounded-lg p-1 text-[#8C6D5B] hover:bg-[#F7EFE5]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {isAdminView ? (
        <AdminPanel
          isAuthenticated={isAdminAuthed}
          products={products}
          categories={categories}
          orders={orders}
          settings={settings}
          onAuthenticate={handleAuthenticate}
          onSetupPin={handleSetupPin}
          onChangePin={handleChangePin}
          onLogout={handleLogoutAdmin}
          onSaveProduct={handleSaveProduct}
          onDeleteProduct={handleDeleteProduct}
          onDuplicateProduct={handleDuplicateProduct}
          onToggleStock={handleToggleStock}
          onToggleFeatured={handleToggleFeatured}
          onUpdateOrderStatus={handleUpdateOrderStatus}
          onSaveSettings={setSettings}
          onImportCatalog={handleImportCatalog}
          onResetDefault={handleResetDefault}
          onExitAdmin={() => handleToggleAdminView(false)}
        />
      ) : (
        <main className="pb-28 md:pb-12">
          <HeroSection
            settings={settings}
            onExploreMenu={scrollToMenu}
            onOpenCustomCake={() => setCustomCakeOpen(true)}
          />

          {/* Menu Catalog Section */}
          <section ref={menuRef} id="menu" className="mx-auto max-w-7xl px-3.5 py-6 sm:px-6 sm:py-10">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#C86D2D]">
                  Fresh Daily Menu
                </p>
                <h2 className="font-display text-2xl font-bold text-[#2C1810] sm:text-3xl">
                  Cakes, Pastries &amp; Celebration Store
                </h2>
              </div>

              {/* Filter & Sort Controls */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEgglessOnly((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                    egglessOnly
                      ? 'border-emerald-700 bg-emerald-50 text-emerald-900'
                      : 'border-[#EADBC8] bg-white text-[#4A2C20]'
                  }`}
                >
                  <span className="h-2 w-2 rounded-full bg-emerald-600" />
                  <span>Eggless Only</span>
                </button>

                <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#EADBC8] bg-white px-2.5 py-1.5 text-xs font-bold text-[#4A2C20]">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[#C86D2D]" />
                  <select
                    aria-label="Sort products"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value as SortOrder)}
                    className="bg-transparent text-xs font-bold focus:outline-none"
                  >
                    <option value="featured">Featured First</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Category Pills (Horizontal Swipe on Mobile) */}
            <div className="mt-4 flex gap-2 overflow-x-auto pb-2 no-scrollbar">
              {['All', ...categories].map((cat) => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`shrink-0 rounded-2xl px-4 py-2 text-xs font-extrabold transition ${
                      active
                        ? 'bg-[#2C1810] text-[#FDE68A] shadow-xs'
                        : 'border border-[#EADBC8] bg-white text-[#5C4033] hover:bg-[#F7EFE5]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {/* Product Grid: 1-col mobile friendly, 2-col tablet, 3/4-col PC */}
            {filteredProducts.length === 0 ? (
              <div className="mt-6 rounded-3xl border border-[#EADBC8] bg-white p-8 text-center">
                <p className="font-display text-lg font-bold text-[#2C1810]">
                  No items matched your search
                </p>
                <p className="mt-1 text-xs text-[#6B4F3F]">
                  Try clearing filters or send a Custom Cake request directly to Shakti Bakers.
                </p>
                <div className="mt-4 flex justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCategory('All');
                      setSearchQuery('');
                      setEgglessOnly(false);
                    }}
                    className="rounded-xl border border-[#EADBC8] px-4 py-2 text-xs font-bold text-[#2C1810]"
                  >
                    Reset Filters
                  </button>
                  <button
                    type="button"
                    onClick={() => setCustomCakeOpen(true)}
                    className="rounded-xl bg-[#C86D2D] px-4 py-2 text-xs font-bold text-white"
                  >
                    Request Custom Cake
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onSelect={(p) => setSelectedProduct(p)}
                  />
                ))}
              </div>
            )}

            {/* Custom Cake Banner Card */}
            <div className="mt-8 flex flex-col justify-between gap-4 rounded-3xl bg-gradient-to-r from-[#2C1810] via-[#4A2C20] to-[#6E3B23] p-5 text-white shadow-lg sm:flex-row sm:items-center sm:p-7">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold text-[#FDE68A]">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Wedding, Engagement &amp; Photo Cakes</span>
                </div>
                <h3 className="mt-2 font-display text-xl font-bold sm:text-2xl">
                  Need a Custom 2-Tier, Photo, or Theme Cake?
                </h3>
                <p className="mt-1 text-xs text-[#EADBC8] sm:text-sm">
                  Tell us your required kg weight, flavor &amp; occasion — get instant quote &amp;
                  booking on WhatsApp.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCustomCakeOpen(true)}
                className="h-12 shrink-0 rounded-2xl bg-[#FDE68A] px-6 text-xs font-extrabold text-[#2C1810] shadow-md transition hover:bg-amber-300 active:scale-95 sm:text-sm"
              >
                Design Custom Cake →
              </button>
            </div>
          </section>

          <ShopPresentationSection settings={settings} />

          {/* Footer */}
          <footer className="border-t border-[#EADBC8] bg-[#2C1810] px-4 py-8 text-center text-xs text-[#EADBC8]">
            <p className="font-display text-base font-bold text-white">
              {settings.shopName} ({settings.hindiTitle})
            </p>
            <p className="mt-1 text-[11px] text-[#EADBC8]/80">{settings.address}</p>
            <p className="mt-2 text-[11px]">
              {settings.hoursSummary} • Phone: {settings.displayPhone}
            </p>
            <button
              type="button"
              onClick={() => handleToggleAdminView(true)}
              className="mt-3 text-[11px] font-bold text-[#FDE68A] underline underline-offset-2"
            >
              Bakery Owner Login (Manage Cakes &amp; Prices)
            </button>
          </footer>
        </main>
      )}

      {/* Mobile Fixed Bottom Nav & Sticky Cart Bar */}
      <MobileBottomBar
        cartCount={cartCount}
        cartTotal={cartTotal}
        isAdminView={isAdminView}
        onOpenCart={() => setCartOpen(true)}
        onScrollMenu={scrollToMenu}
        onOpenCustomCake={() => setCustomCakeOpen(true)}
        onScrollVisit={scrollToVisit}
        onToggleAdmin={handleToggleAdminView}
      />

      {/* Modals & Drawers */}
      <ProductSheetModal
        product={selectedProduct}
        onClose={handleCloseProductModal}
        onAddToCart={handleAddToCart}
      />

      <CartCheckoutDrawer
        open={cartOpen}
        cart={cart}
        settings={settings}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveCartItem}
        onOrderBooked={handleOrderBooked}
      />

      <CustomCakeModal
        open={customCakeOpen}
        settings={settings}
        onClose={() => setCustomCakeOpen(false)}
      />

      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed left-1/2 top-20 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#2C1810] px-4 py-2.5 text-xs font-bold text-white shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}

export default App;
