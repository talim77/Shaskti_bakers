import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Download,
  Edit3,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogOut,
  MessageCircle,
  Package,
  Plus,
  RotateCcw,
  Search,
  Settings,
  ShoppingBag,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { OrderRecord, OrderStatus, Product, ShopSettings } from '../types/bakery';
import { sanitizeImageUrl } from '../utils/security';
import {
  buildStatusUpdateWhatsAppUrl,
  cleanWhatsAppDigits,
  formatINR,
} from '../utils/whatsapp';
import { AdminProductForm } from './AdminProductForm';

interface AdminPanelProps {
  isAuthenticated: boolean;
  products: Product[];
  categories: string[];
  orders: OrderRecord[];
  settings: ShopSettings;
  onAuthenticate: (pin: string) => Promise<{ ok: boolean; error?: string }>;
  onSetupPin: (newPin: string) => Promise<{ ok: boolean; error?: string }>;
  onChangePin: (currentPin: string, newPin: string) => Promise<{ ok: boolean; error?: string }>;
  onLogout: () => void;
  onSaveProduct: (product: Product, newCategory?: string) => void;
  onDeleteProduct: (productId: string) => void;
  onDuplicateProduct: (product: Product) => void;
  onToggleStock: (productId: string) => void;
  onToggleFeatured: (productId: string) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onSaveSettings: (settings: ShopSettings) => void;
  onImportCatalog: (data: unknown) => void;
  onResetDefault: () => void;
  onExitAdmin: () => void;
}

type AdminTab = 'products' | 'orders' | 'settings';

const ORDER_STATUSES: OrderStatus[] = [
  'Sent to WhatsApp',
  'Confirmed',
  'Preparing',
  'Ready',
  'Delivered',
  'Cancelled',
];

export function AdminPanel({
  isAuthenticated,
  products,
  categories,
  orders,
  settings,
  onAuthenticate,
  onSetupPin,
  onChangePin,
  onLogout,
  onSaveProduct,
  onDeleteProduct,
  onDuplicateProduct,
  onToggleStock,
  onToggleFeatured,
  onUpdateOrderStatus,
  onSaveSettings,
  onImportCatalog,
  onResetDefault,
  onExitAdmin,
}: AdminPanelProps) {
  const [pinInput, setPinInput] = useState('');
  const [setupConfirmPin, setSetupConfirmPin] = useState('');
  const [showLoginPin, setShowLoginPin] = useState(false);
  const [pinError, setPinError] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [draftSettings, setDraftSettings] = useState<ShopSettings>(settings);
  const [settingsSavedMsg, setSettingsSavedMsg] = useState('');

  // Change PIN modal state
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [currentPinInput, setCurrentPinInput] = useState('');
  const [newPinInput, setNewPinInput] = useState('');
  const [confirmPinInput, setConfirmPinInput] = useState('');
  const [showModalPins, setShowModalPins] = useState(false);
  const [pinChangeError, setPinChangeError] = useState('');
  const [pinChangeSuccess, setPinChangeSuccess] = useState('');

  useEffect(() => {
    setDraftSettings(settings);
  }, [settings]);

  if (!isAuthenticated) {
    const legacyPin = (settings as ShopSettings & { adminPin?: string }).adminPin;
    const needsPinSetup = !settings.adminPinHash && !legacyPin;

    const handlePinSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setPinError('');

      if (needsPinSetup) {
        if (pinInput.trim() !== setupConfirmPin.trim()) {
          setPinError('PIN and Confirm PIN do not match.');
          return;
        }
        const setupRes = await onSetupPin(pinInput.trim());
        if (setupRes.ok) {
          setPinInput('');
          setSetupConfirmPin('');
        } else {
          setPinError(setupRes.error || 'Could not configure Owner PIN.');
        }
        return;
      }

      const authRes = await onAuthenticate(pinInput.trim());
      if (authRes.ok) {
        setPinError('');
        setPinInput('');
      } else {
        setPinError(authRes.error || 'Incorrect PIN. Please try again.');
      }
    };

    return (
      <section className="mx-auto w-full max-w-md overflow-x-hidden px-4 py-10 pb-28 sm:py-12">
        <div className="rounded-3xl border border-[#EADBC8] bg-white p-5 text-center shadow-lg sm:p-6">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#2C1810] text-[#FDE68A]">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-[#2C1810]">
            {settings.shopName} Owner Admin
          </h1>
          <p className="mt-1 text-xs text-[#6B4F3F]">
            {needsPinSetup
              ? 'Create a custom Owner PIN to secure this browser admin panel'
              : 'Manage cakes, kg/gram pricing, flavors, stock & WhatsApp settings'}
          </p>

          <form onSubmit={handlePinSubmit} className="mt-5 space-y-3 text-left">
            <label className="text-xs font-bold text-[#2C1810]">
              {needsPinSetup ? 'Create Owner PIN (4–12 characters)' : 'Enter Owner PIN'}
            </label>
            <div className="relative">
              <KeyRound className="absolute left-3.5 top-3 h-4 w-4 text-[#8C6D5B]" />
              <input
                type={showLoginPin ? 'text' : 'password'}
                inputMode="numeric"
                minLength={4}
                maxLength={12}
                required
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder={needsPinSetup ? 'Choose new Owner PIN' : 'Enter Owner PIN'}
                className="w-full rounded-2xl border border-[#EADBC8] bg-[#FFFBF5] py-2.5 pl-10 pr-10 text-sm font-bold tracking-widest focus:border-[#C86D2D] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowLoginPin((v) => !v)}
                aria-label={showLoginPin ? 'Hide PIN' : 'Show PIN'}
                className="absolute right-3 top-2.5 rounded-lg p-1 text-[#8C6D5B] hover:text-[#2C1810]"
              >
                {showLoginPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            {needsPinSetup && (
              <div>
                <label className="text-xs font-bold text-[#2C1810]">Confirm Owner PIN</label>
                <input
                  type={showLoginPin ? 'text' : 'password'}
                  inputMode="numeric"
                  minLength={4}
                  maxLength={12}
                  required
                  value={setupConfirmPin}
                  onChange={(e) => setSetupConfirmPin(e.target.value)}
                  placeholder="Re-enter Owner PIN"
                  className="mt-1 w-full rounded-2xl border border-[#EADBC8] bg-[#FFFBF5] px-3.5 py-2.5 text-sm font-bold tracking-widest focus:border-[#C86D2D] focus:outline-none"
                />
              </div>
            )}

            {pinError && <p className="text-xs font-bold text-red-600">{pinError}</p>}

            <button
              type="submit"
              className="h-11 w-full rounded-2xl bg-[#2C1810] text-sm font-extrabold text-white shadow-sm transition hover:bg-[#C86D2D]"
            >
              {needsPinSetup ? 'Set Owner PIN & Unlock' : 'Unlock Owner Panel'}
            </button>
          </form>

          <div className="mt-4 rounded-2xl bg-[#F7EFE5] px-3 py-2.5 text-[11px] font-medium text-[#5C4033]">
            {needsPinSetup ? (
              <span>
                First-time setup: choose a strong private PIN (avoid simple codes like 1234).
              </span>
            ) : (
              <span>Owner PIN is salted &amp; hashed locally in this browser.</span>
            )}
          </div>

          <button
            type="button"
            onClick={onExitAdmin}
            className="mt-4 text-xs font-bold text-[#C86D2D] hover:underline"
          >
            ← Back to Storefront
          </button>
        </div>
      </section>
    );
  }

  const filteredProducts = products.filter((p) => {
    const matchesCategory = categoryFilter === 'All' || p.category === categoryFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.flavors.some((f) => f.toLowerCase().includes(q));
    return matchesCategory && matchesSearch;
  });

  const inStockCount = products.filter((p) => p.inStock).length;
  const outOfStockCount = products.length - inStockCount;

  const handleExportCatalog = () => {
    const safeExportSettings = { ...settings } as Record<string, unknown>;
    delete safeExportSettings.adminPin;
    delete safeExportSettings.adminPinHash;
    delete safeExportSettings.adminPinSalt;
    const payload = JSON.stringify({ products, categories, settings: safeExportSettings }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'shakti-bakers-catalog.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportCatalogFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        onImportCatalog(parsed);
        setSettingsSavedMsg('Catalog JSON imported successfully!');
        setTimeout(() => setSettingsSavedMsg(''), 3000);
      } catch (err) {
        setSettingsSavedMsg(err instanceof Error ? err.message : 'Invalid JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const handleSaveSettingsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings({
      ...draftSettings,
      adminPinHash: settings.adminPinHash,
      adminPinSalt: settings.adminPinSalt,
    });
    setSettingsSavedMsg('Shop & WhatsApp settings saved!');
    setTimeout(() => setSettingsSavedMsg(''), 3000);
  };

  const openChangePinModal = () => {
    setCurrentPinInput('');
    setNewPinInput('');
    setConfirmPinInput('');
    setPinChangeError('');
    setPinChangeSuccess('');
    setPinModalOpen(true);
  };

  const handleChangePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinChangeError('');
    setPinChangeSuccess('');

    const cleanNew = newPinInput.trim();
    if (cleanNew.length < 4 || cleanNew.length > 12) {
      setPinChangeError('New PIN must be 4 to 12 digits/characters.');
      return;
    }
    if (cleanNew !== confirmPinInput.trim()) {
      setPinChangeError('New PIN and Confirm PIN do not match.');
      return;
    }

    const res = await onChangePin(currentPinInput.trim(), cleanNew);
    if (!res.ok) {
      setPinChangeError(res.error || 'Could not update Owner PIN.');
      return;
    }
    setPinChangeSuccess('Owner PIN updated successfully!');
    setTimeout(() => {
      setPinModalOpen(false);
      setPinChangeSuccess('');
    }, 1200);
  };

  return (
    <section className="mx-auto w-full max-w-7xl overflow-x-hidden px-3 pb-24 pt-4 sm:px-6 sm:pb-12 sm:pt-5">
      {/* Top Admin Header */}
      <div className="flex flex-col justify-between gap-3 rounded-3xl border border-[#EADBC8] bg-white p-3.5 shadow-xs sm:flex-row sm:items-center sm:p-5">
        <div className="min-w-0">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#C86D2D]">
            Owner Management Console
          </p>
          <h1 className="break-words font-display text-lg font-bold text-[#2C1810] sm:text-2xl">
            {settings.shopName} Admin Dashboard
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setEditingProduct(null);
              setFormOpen(true);
            }}
            className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-2xl bg-[#C86D2D] px-3.5 text-xs font-extrabold text-white shadow-xs hover:bg-[#B25C21] sm:flex-none sm:px-4"
          >
            <Plus className="h-4 w-4 shrink-0" />
            <span>Add Cake / Product</span>
          </button>
          <button
            type="button"
            onClick={openChangePinModal}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-2xl border border-[#EADBC8] bg-[#FFFBF5] px-3 text-xs font-bold text-[#2C1810] hover:bg-[#F7EFE5]"
          >
            <KeyRound className="h-3.5 w-3.5 text-[#C86D2D]" />
            <span>Change PIN</span>
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-2xl border border-[#EADBC8] bg-[#FFFBF5] px-3 text-xs font-bold text-[#4A2C20] hover:bg-[#F7EFE5]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Lock</span>
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="mt-3.5 grid grid-cols-2 gap-2.5 sm:mt-4 sm:grid-cols-4 sm:gap-4">
        <div className="min-w-0 rounded-2xl border border-[#EADBC8] bg-white p-3 sm:p-3.5">
          <p className="text-[11px] font-bold text-[#7B5E4E]">Total Products</p>
          <p className="mt-1 text-xl font-extrabold text-[#2C1810] sm:text-2xl">
            {products.length}
          </p>
        </div>
        <div className="min-w-0 rounded-2xl border border-[#EADBC8] bg-white p-3 sm:p-3.5">
          <p className="text-[11px] font-bold text-[#7B5E4E]">Active / In Stock</p>
          <p className="mt-1 text-xl font-extrabold text-emerald-700 sm:text-2xl">
            {inStockCount}
          </p>
        </div>
        <div className="min-w-0 rounded-2xl border border-[#EADBC8] bg-white p-3 sm:p-3.5">
          <p className="text-[11px] font-bold text-[#7B5E4E]">Sold Out</p>
          <p className="mt-1 text-xl font-extrabold text-amber-700 sm:text-2xl">
            {outOfStockCount}
          </p>
        </div>
        <div className="min-w-0 rounded-2xl border border-[#EADBC8] bg-white p-3 sm:p-3.5">
          <p className="text-[11px] font-bold text-[#7B5E4E]">WhatsApp Orders</p>
          <p className="mt-1 text-xl font-extrabold text-[#C86D2D] sm:text-2xl">
            {orders.length}
          </p>
        </div>
      </div>

      {/* Admin Tabs */}
      <div className="mt-4 flex w-full min-w-0 gap-2 overflow-x-auto pb-1 no-scrollbar sm:mt-5">
        <button
          type="button"
          onClick={() => setActiveTab('products')}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-2xl px-3.5 py-2.5 text-xs font-extrabold transition ${
            activeTab === 'products'
              ? 'bg-[#2C1810] text-white'
              : 'border border-[#EADBC8] bg-white text-[#4A2C20]'
          }`}
        >
          <Package className="h-4 w-4" />
          <span>Products ({products.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('orders')}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-2xl px-3.5 py-2.5 text-xs font-extrabold transition ${
            activeTab === 'orders'
              ? 'bg-[#2C1810] text-white'
              : 'border border-[#EADBC8] bg-white text-[#4A2C20]'
          }`}
        >
          <ShoppingBag className="h-4 w-4" />
          <span>Orders ({orders.length})</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setDraftSettings(settings);
            setActiveTab('settings');
          }}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-2xl px-3.5 py-2.5 text-xs font-extrabold transition ${
            activeTab === 'settings'
              ? 'bg-[#2C1810] text-white'
              : 'border border-[#EADBC8] bg-white text-[#4A2C20]'
          }`}
        >
          <Settings className="h-4 w-4" />
          <span>Settings &amp; PIN</span>
        </button>
      </div>

      {/* TAB 1: PRODUCTS MANAGER */}
      {activeTab === 'products' && (
        <div className="mt-4 min-w-0 space-y-4">
          {/* Search & Category Filter */}
          <div className="flex min-w-0 flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative min-w-0 flex-1">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-[#8C6D5B]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search cake name, flavor, category..."
                className="w-full rounded-2xl border border-[#EADBC8] bg-white py-2.5 pl-10 pr-4 text-sm focus:border-[#C86D2D] focus:outline-none"
              />
            </div>

            <div className="flex w-full min-w-0 gap-1.5 overflow-x-auto pb-1 no-scrollbar sm:w-auto">
              {['All', ...categories].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`shrink-0 rounded-xl px-3 py-2 text-xs font-bold ${
                    categoryFilter === cat
                      ? 'bg-[#C86D2D] text-white'
                      : 'border border-[#EADBC8] bg-white text-[#5C4033]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Product Management Cards */}
          <div className="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-2">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="flex min-w-0 flex-col justify-between gap-3 overflow-hidden rounded-3xl border border-[#EADBC8] bg-white p-3.5 shadow-xs"
              >
                <div className="flex min-w-0 gap-3">
                  <img
                    src={sanitizeImageUrl(product.image)}
                    alt={product.name}
                    className="h-16 w-16 shrink-0 rounded-2xl object-cover sm:h-20 sm:w-20"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex min-w-0 items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <span className="block text-[10px] font-extrabold uppercase tracking-wider text-[#C86D2D]">
                          {product.category}
                        </span>
                        <h3 className="break-words font-display text-sm font-bold leading-snug text-[#2C1810] sm:text-base">
                          {product.name}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleFeatured(product.id)}
                        title={product.featured ? 'Featured item' : 'Mark as featured'}
                        className={`shrink-0 rounded-lg p-1.5 ${
                          product.featured ? 'bg-amber-50 text-amber-500' : 'text-stone-300'
                        }`}
                      >
                        <Star className={`h-4 w-4 ${product.featured ? 'fill-amber-400' : ''}`} />
                      </button>
                    </div>

                    <p className="mt-1 break-words text-[11px] font-semibold leading-snug text-[#5C4033]">
                      Flavors: {product.flavors.join(', ')}
                    </p>

                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {product.weights.map((w) => (
                        <span
                          key={w.id}
                          className="rounded-lg bg-[#F7EFE5] px-2 py-0.5 text-[10px] font-bold text-[#2C1810]"
                        >
                          {w.label}: {formatINR(w.price)}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Controls Row */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F7EFE5] pt-2.5">
                  <button
                    type="button"
                    onClick={() => onToggleStock(product.id)}
                    className={`rounded-xl px-2.5 py-1.5 text-[11px] font-extrabold transition ${
                      product.inStock
                        ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                        : 'bg-red-100 text-red-700 hover:bg-red-200'
                    }`}
                  >
                    {product.inStock ? '● In Stock' : '○ Sold Out'}
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingProduct(product);
                        setFormOpen(true);
                      }}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#EADBC8] bg-[#FFFBF5] px-2.5 py-1.5 text-[11px] font-bold text-[#2C1810] hover:bg-[#F7EFE5]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDuplicateProduct(product)}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#EADBC8] bg-[#FFFBF5] px-2.5 py-1.5 text-[11px] font-bold text-[#4A2C20] hover:bg-[#F7EFE5]"
                      title="Duplicate product"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Delete "${product.name}" from menu?`)) {
                          onDeleteProduct(product.id);
                        }
                      }}
                      className="inline-flex items-center rounded-xl border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11px] font-bold text-red-600 hover:bg-red-100"
                      title="Delete product"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: ORDERS LOG */}
      {activeTab === 'orders' && (
        <div className="mt-4 min-w-0 space-y-3">
          {orders.length === 0 ? (
            <div className="rounded-3xl border border-[#EADBC8] bg-white p-8 text-center">
              <ShoppingBag className="mx-auto h-10 w-10 text-[#C86D2D]" />
              <h3 className="mt-3 font-display text-lg font-bold text-[#2C1810]">
                No Orders Booked Yet
              </h3>
              <p className="mt-1 text-xs text-[#6B4F3F]">
                Whenever a customer books an order via WhatsApp from the storefront, it gets
                logged here for tracking.
              </p>
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="min-w-0 overflow-hidden rounded-3xl border border-[#EADBC8] bg-white p-3.5 shadow-xs sm:p-4"
              >
                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-[#2C1810] px-2 py-0.5 text-[11px] font-bold text-[#FDE68A]">
                        #{order.id}
                      </span>
                      <span className="text-xs font-bold text-[#5C4033]">
                        {new Date(order.createdAt).toLocaleString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <h3 className="mt-1.5 break-words text-sm font-extrabold text-[#2C1810]">
                      {order.customerName} • {order.customerPhone}
                    </h3>
                    <p className="break-words text-xs text-[#6B4F3F]">
                      {order.orderType === 'delivery' ? 'Delivery:' : 'Pickup:'}{' '}
                      {order.address} ({order.deliveryDate} • {order.deliverySlot})
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 sm:flex-col sm:items-end">
                    <p className="text-lg font-extrabold text-[#C86D2D]">
                      {formatINR(order.subtotal)}
                    </p>
                    <select
                      value={order.status}
                      onChange={(e) =>
                        onUpdateOrderStatus(order.id, e.target.value as OrderStatus)
                      }
                      className="rounded-xl border border-[#EADBC8] bg-[#FFFBF5] px-2.5 py-1.5 text-xs font-bold text-[#2C1810]"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mt-3 space-y-1.5 rounded-2xl bg-[#FFFBF5] p-3 text-xs">
                  {order.items.map((item) => (
                    <div key={item.cartItemId} className="flex justify-between gap-2">
                      <span className="min-w-0 break-words">
                        <strong>{item.quantity}×</strong> {item.productName} ({item.weightLabel},{' '}
                        {item.selectedFlavor}, {item.selectedEggOption})
                        {item.cakeMessage ? ` — "${item.cakeMessage}"` : ''}
                      </span>
                      <span className="shrink-0 font-bold">
                        {formatINR(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  ))}
                  {order.notes && (
                    <p className="break-words pt-1 text-[11px] italic text-[#7B5E4E]">
                      Note: {order.notes}
                    </p>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  <a
                    href={buildStatusUpdateWhatsAppUrl(order, settings)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>Send Status Update on WhatsApp</span>
                  </a>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 3: SHOP & WHATSAPP SETTINGS */}
      {activeTab === 'settings' && (
        <div className="mt-4 grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
          <form
            onSubmit={handleSaveSettingsSubmit}
            className="min-w-0 space-y-4 rounded-3xl border border-[#EADBC8] bg-white p-4 shadow-xs sm:p-6 lg:col-span-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-[#2C1810]">
                Shop Details &amp; WhatsApp Receiver Number
              </h2>
              <button
                type="button"
                onClick={openChangePinModal}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#F7EFE5] px-3 py-1.5 text-xs font-bold text-[#8C4A1C] hover:bg-[#EADBC8]"
              >
                <KeyRound className="h-3.5 w-3.5" />
                <span>Change PIN</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-bold text-[#2C1810]">Shop Name</label>
                <input
                  type="text"
                  value={draftSettings.shopName}
                  onChange={(e) =>
                    setDraftSettings((s) => ({ ...s, shopName: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-[#EADBC8] bg-[#FFFBF5] px-3 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-[#2C1810]">Hindi Title</label>
                <input
                  type="text"
                  value={draftSettings.hindiTitle}
                  onChange={(e) =>
                    setDraftSettings((s) => ({ ...s, hindiTitle: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-[#EADBC8] bg-[#FFFBF5] px-3 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-bold text-[#2C1810]">
                  Owner WhatsApp Number (with 91)
                </label>
                <input
                  type="text"
                  value={draftSettings.whatsappNumber}
                  onChange={(e) =>
                    setDraftSettings((s) => ({ ...s, whatsappNumber: e.target.value }))
                  }
                  placeholder="919839439045"
                  className="mt-1 w-full rounded-xl border border-[#EADBC8] bg-[#FFFBF5] px-3 py-2.5 text-sm font-bold text-emerald-800"
                />
                <p className="mt-1 break-all text-[11px] text-[#7B5E4E]">
                  Orders open:{' '}
                  <code>api.whatsapp.com/send?phone={cleanWhatsAppDigits(draftSettings.whatsappNumber)}</code>
                </p>
              </div>
              <div>
                <label className="text-xs font-bold text-[#2C1810]">Display Phone Number</label>
                <input
                  type="text"
                  value={draftSettings.displayPhone}
                  onChange={(e) =>
                    setDraftSettings((s) => ({ ...s, displayPhone: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-[#EADBC8] bg-[#FFFBF5] px-3 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-[#2C1810]">Shop Address</label>
              <textarea
                rows={2}
                value={draftSettings.address}
                onChange={(e) =>
                  setDraftSettings((s) => ({ ...s, address: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-[#EADBC8] bg-[#FFFBF5] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#2C1810]">Opening Hours Label</label>
              <input
                type="text"
                value={draftSettings.hoursSummary}
                onChange={(e) =>
                  setDraftSettings((s) => ({ ...s, hoursSummary: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-[#EADBC8] bg-[#FFFBF5] px-3 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#2C1810]">Delivery / Pickup Note</label>
              <input
                type="text"
                value={draftSettings.deliveryNote}
                onChange={(e) =>
                  setDraftSettings((s) => ({ ...s, deliveryNote: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-[#EADBC8] bg-[#FFFBF5] px-3 py-2.5 text-sm"
              />
            </div>

            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-[#EADBC8] bg-[#FFFBF5] px-3.5 py-3">
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-[#2C1810]">Home Delivery Option</p>
                <p className="text-[11px] text-[#6B4F3F]">
                  {draftSettings.homeDeliveryEnabled
                    ? 'Active — Customers can choose Home Delivery or Self Pickup'
                    : 'Paused — Shown as "Coming Soon" (Self Pickup Only)'}
                </p>
              </div>
              <input
                type="checkbox"
                checked={Boolean(draftSettings.homeDeliveryEnabled)}
                onChange={(e) =>
                  setDraftSettings((s) => ({
                    ...s,
                    homeDeliveryEnabled: e.target.checked,
                  }))
                }
                className="h-4 w-4 shrink-0 accent-[#C86D2D]"
              />
            </label>

            {settingsSavedMsg && (
              <div className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800">
                {settingsSavedMsg}
              </div>
            )}

            <button
              type="submit"
              className="h-11 w-full rounded-2xl bg-[#2C1810] px-6 text-xs font-extrabold text-white hover:bg-[#C86D2D] sm:w-auto"
            >
              Save Shop Settings
            </button>
          </form>

          {/* Backup & Restore Card */}
          <div className="min-w-0 space-y-4 rounded-3xl border border-[#EADBC8] bg-white p-4 shadow-xs sm:p-6 lg:col-span-4">
            <h2 className="font-display text-lg font-bold text-[#2C1810]">
              Catalog Backup &amp; Reset
            </h2>
            <p className="text-xs leading-relaxed text-[#6B4F3F]">
              Export your complete cake menu &amp; shop settings as a JSON backup or import an
              existing menu file anytime.
            </p>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleExportCatalog}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-[#EADBC8] bg-[#FFFBF5] text-xs font-bold text-[#2C1810] hover:bg-[#F7EFE5]"
              >
                <Download className="h-4 w-4 text-[#C86D2D]" />
                <span>Export Catalog JSON</span>
              </button>

              <label className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-[#EADBC8] bg-[#FFFBF5] text-xs font-bold text-[#2C1810] hover:bg-[#F7EFE5]">
                <Upload className="h-4 w-4 text-[#C86D2D]" />
                <span>Import Catalog JSON</span>
                <input
                  type="file"
                  accept="application/json"
                  onChange={handleImportCatalogFile}
                  className="hidden"
                />
              </label>

              <button
                type="button"
                onClick={() => {
                  if (
                    window.confirm(
                      'Reset all cakes and shop settings back to default Shakti Bakers menu?'
                    )
                  ) {
                    onResetDefault();
                  }
                }}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-red-200 bg-red-50 text-xs font-bold text-red-700 hover:bg-red-100"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Reset to Default Menu</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Change PIN Modal */}
      {pinModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Change Owner PIN"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPinModalOpen(false);
          }}
        >
          <div className="w-full max-w-md overflow-hidden rounded-t-3xl bg-[#FFFBF5] shadow-2xl sm:rounded-3xl">
            <div className="flex items-center justify-between border-b border-[#EADBC8] bg-[#2C1810] px-4 py-3.5 text-white">
              <div className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-[#FDE68A]" />
                <h2 className="font-display text-base font-bold">Change Owner Admin PIN</h2>
              </div>
              <button
                type="button"
                onClick={() => setPinModalOpen(false)}
                aria-label="Close PIN modal"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleChangePinSubmit} className="space-y-3.5 p-4 sm:p-5">
              <div>
                <label className="text-xs font-bold text-[#2C1810]">Current PIN *</label>
                <input
                  type={showModalPins ? 'text' : 'password'}
                  inputMode="numeric"
                  required
                  value={currentPinInput}
                  onChange={(e) => setCurrentPinInput(e.target.value)}
                  placeholder="Enter current PIN"
                  className="mt-1 w-full rounded-xl border border-[#EADBC8] bg-white px-3 py-2.5 text-sm font-bold tracking-widest focus:border-[#C86D2D] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#2C1810]">
                  New PIN (4–12 characters) *
                </label>
                <input
                  type={showModalPins ? 'text' : 'password'}
                  inputMode="numeric"
                  required
                  minLength={4}
                  maxLength={12}
                  value={newPinInput}
                  onChange={(e) => setNewPinInput(e.target.value)}
                  placeholder="Enter new PIN"
                  className="mt-1 w-full rounded-xl border border-[#EADBC8] bg-white px-3 py-2.5 text-sm font-bold tracking-widest focus:border-[#C86D2D] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#2C1810]">Confirm New PIN *</label>
                <input
                  type={showModalPins ? 'text' : 'password'}
                  inputMode="numeric"
                  required
                  minLength={4}
                  maxLength={12}
                  value={confirmPinInput}
                  onChange={(e) => setConfirmPinInput(e.target.value)}
                  placeholder="Re-enter new PIN"
                  className="mt-1 w-full rounded-xl border border-[#EADBC8] bg-white px-3 py-2.5 text-sm font-bold tracking-widest focus:border-[#C86D2D] focus:outline-none"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#5C4033]">
                <input
                  type="checkbox"
                  checked={showModalPins}
                  onChange={(e) => setShowModalPins(e.target.checked)}
                  className="h-4 w-4 accent-[#C86D2D]"
                />
                <span>Show PIN digits</span>
              </label>

              {pinChangeError && (
                <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-700">
                  {pinChangeError}
                </p>
              )}

              {pinChangeSuccess && (
                <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{pinChangeSuccess}</span>
                </div>
              )}

              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setPinModalOpen(false)}
                  className="flex-1 rounded-2xl border border-[#EADBC8] bg-white py-2.5 text-xs font-bold text-[#4A2C20]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-2xl bg-[#2C1810] py-2.5 text-xs font-extrabold text-white hover:bg-[#C86D2D]"
                >
                  Update PIN
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Product Add / Edit Modal */}
      <AdminProductForm
        open={formOpen}
        editingProduct={editingProduct}
        categories={categories}
        onClose={() => {
          setFormOpen(false);
          setEditingProduct(null);
        }}
        onSave={onSaveProduct}
      />
    </section>
  );
}
