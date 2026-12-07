import { useState } from 'react';
import {
  Copy,
  Download,
  Edit3,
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
} from 'lucide-react';
import { OrderRecord, OrderStatus, Product, ShopSettings } from '../types/bakery';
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
  onAuthenticate: (pin: string) => boolean;
  onLogout: () => void;
  onSaveProduct: (product: Product, newCategory?: string) => void;
  onDeleteProduct: (productId: string) => void;
  onDuplicateProduct: (product: Product) => void;
  onToggleStock: (productId: string) => void;
  onToggleFeatured: (productId: string) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onSaveSettings: (settings: ShopSettings) => void;
  onImportCatalog: (data: {
    products?: Product[];
    categories?: string[];
    settings?: ShopSettings;
  }) => void;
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
  const [pinError, setPinError] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [draftSettings, setDraftSettings] = useState<ShopSettings>(settings);
  const [settingsSavedMsg, setSettingsSavedMsg] = useState('');

  if (!isAuthenticated) {
    const handlePinSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (onAuthenticate(pinInput.trim())) {
        setPinError('');
        setPinInput('');
      } else {
        setPinError('Incorrect PIN. Try again.');
      }
    };

    return (
      <section className="mx-auto max-w-md px-4 py-12">
        <div className="rounded-3xl border border-[#EADBC8] bg-white p-6 text-center shadow-lg">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#2C1810] text-[#FDE68A]">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-[#2C1810]">
            {settings.shopName} Owner Admin
          </h1>
          <p className="mt-1 text-xs text-[#6B4F3F]">
            Manage cakes, kg/gram pricing, flavors, stock &amp; WhatsApp order settings
          </p>

          <form onSubmit={handlePinSubmit} className="mt-5 space-y-3 text-left">
            <label className="text-xs font-bold text-[#2C1810]">Enter Owner PIN</label>
            <div className="relative">
              <KeyRound className="absolute left-3.5 top-3 h-4 w-4 text-[#8C6D5B]" />
              <input
                type="password"
                inputMode="numeric"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Enter 4-digit PIN"
                className="w-full rounded-2xl border border-[#EADBC8] bg-[#FFFBF5] py-2.5 pl-10 pr-4 text-sm font-bold tracking-widest focus:border-[#C86D2D] focus:outline-none"
              />
            </div>

            {pinError && <p className="text-xs font-bold text-red-600">{pinError}</p>}

            <button
              type="submit"
              className="h-11 w-full rounded-2xl bg-[#2C1810] text-sm font-extrabold text-white shadow-sm transition hover:bg-[#C86D2D]"
            >
              Unlock Owner Panel
            </button>
          </form>

          <div className="mt-4 rounded-2xl bg-[#F7EFE5] px-3 py-2 text-[11px] font-medium text-[#5C4033]">
            Default Owner PIN: <strong className="text-[#2C1810]">1234</strong> (You can change it
            inside Shop Settings)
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
    const payload = JSON.stringify({ products, categories, settings }, null, 2);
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
      } catch {
        setSettingsSavedMsg('Invalid JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const handleSaveSettingsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(draftSettings);
    setSettingsSavedMsg('Shop & WhatsApp settings saved!');
    setTimeout(() => setSettingsSavedMsg(''), 3000);
  };

  return (
    <section className="mx-auto max-w-7xl px-3.5 pb-24 pt-5 sm:px-6 sm:pb-12">
      {/* Top Admin Header */}
      <div className="flex flex-col justify-between gap-3 rounded-3xl border border-[#EADBC8] bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:p-5">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#C86D2D]">
            Owner Management Console
          </p>
          <h1 className="font-display text-xl font-bold text-[#2C1810] sm:text-2xl">
            {settings.shopName} Admin Dashboard
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setEditingProduct(null);
              setFormOpen(true);
            }}
            className="inline-flex h-10 items-center gap-1.5 rounded-2xl bg-[#C86D2D] px-4 text-xs font-extrabold text-white shadow-xs hover:bg-[#B25C21]"
          >
            <Plus className="h-4 w-4" />
            <span>Add Cake / Product</span>
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex h-10 items-center gap-1.5 rounded-2xl border border-[#EADBC8] bg-[#FFFBF5] px-3.5 text-xs font-bold text-[#4A2C20] hover:bg-[#F7EFE5]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Lock</span>
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-4">
        <div className="rounded-2xl border border-[#EADBC8] bg-white p-3.5">
          <p className="text-[11px] font-bold text-[#7B5E4E]">Total Products</p>
          <p className="mt-1 text-2xl font-extrabold text-[#2C1810]">{products.length}</p>
        </div>
        <div className="rounded-2xl border border-[#EADBC8] bg-white p-3.5">
          <p className="text-[11px] font-bold text-[#7B5E4E]">Active / In Stock</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-700">{inStockCount}</p>
        </div>
        <div className="rounded-2xl border border-[#EADBC8] bg-white p-3.5">
          <p className="text-[11px] font-bold text-[#7B5E4E]">Sold Out</p>
          <p className="mt-1 text-2xl font-extrabold text-amber-700">{outOfStockCount}</p>
        </div>
        <div className="rounded-2xl border border-[#EADBC8] bg-white p-3.5">
          <p className="text-[11px] font-bold text-[#7B5E4E]">WhatsApp Orders</p>
          <p className="mt-1 text-2xl font-extrabold text-[#C86D2D]">{orders.length}</p>
        </div>
      </div>

      {/* Admin Tabs */}
      <div className="mt-5 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        <button
          type="button"
          onClick={() => setActiveTab('products')}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-2xl px-4 py-2.5 text-xs font-extrabold transition ${
            activeTab === 'products'
              ? 'bg-[#2C1810] text-white'
              : 'border border-[#EADBC8] bg-white text-[#4A2C20]'
          }`}
        >
          <Package className="h-4 w-4" />
          <span>Cakes &amp; Products ({products.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('orders')}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-2xl px-4 py-2.5 text-xs font-extrabold transition ${
            activeTab === 'orders'
              ? 'bg-[#2C1810] text-white'
              : 'border border-[#EADBC8] bg-white text-[#4A2C20]'
          }`}
        >
          <ShoppingBag className="h-4 w-4" />
          <span>Orders Log ({orders.length})</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setDraftSettings(settings);
            setActiveTab('settings');
          }}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-2xl px-4 py-2.5 text-xs font-extrabold transition ${
            activeTab === 'settings'
              ? 'bg-[#2C1810] text-white'
              : 'border border-[#EADBC8] bg-white text-[#4A2C20]'
          }`}
        >
          <Settings className="h-4 w-4" />
          <span>Shop &amp; WhatsApp Settings</span>
        </button>
      </div>

      {/* TAB 1: PRODUCTS MANAGER */}
      {activeTab === 'products' && (
        <div className="mt-4 space-y-4">
          {/* Search & Category Filter */}
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-[#8C6D5B]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search cake name, flavor, category..."
                className="w-full rounded-2xl border border-[#EADBC8] bg-white py-2.5 pl-10 pr-4 text-sm focus:border-[#C86D2D] focus:outline-none"
              />
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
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
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="flex flex-col justify-between gap-3 rounded-3xl border border-[#EADBC8] bg-white p-3.5 shadow-xs"
              >
                <div className="flex gap-3">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-20 w-20 shrink-0 rounded-2xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#C86D2D]">
                          {product.category}
                        </span>
                        <h3 className="truncate font-display text-base font-bold text-[#2C1810]">
                          {product.name}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleFeatured(product.id)}
                        title={product.featured ? 'Featured item' : 'Mark as featured'}
                        className={`rounded-lg p-1.5 ${
                          product.featured ? 'bg-amber-50 text-amber-500' : 'text-stone-300'
                        }`}
                      >
                        <Star className={`h-4 w-4 ${product.featured ? 'fill-amber-400' : ''}`} />
                      </button>
                    </div>

                    <p className="mt-1 text-[11px] font-semibold text-[#5C4033]">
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
                    className={`rounded-xl px-3 py-1.5 text-[11px] font-extrabold transition ${
                      product.inStock
                        ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                        : 'bg-red-100 text-red-700 hover:bg-red-200'
                    }`}
                  >
                    {product.inStock ? '● In Stock (Tap to Pause)' : '○ Sold Out (Tap to Enable)'}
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
        <div className="mt-4 space-y-3">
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
                className="rounded-3xl border border-[#EADBC8] bg-white p-4 shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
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
                    <h3 className="mt-1.5 text-sm font-extrabold text-[#2C1810]">
                      {order.customerName} • {order.customerPhone}
                    </h3>
                    <p className="text-xs text-[#6B4F3F]">
                      {order.orderType === 'delivery' ? '🚚 Delivery:' : '🏪 Pickup:'}{' '}
                      {order.address} ({order.deliveryDate} • {order.deliverySlot})
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-lg font-extrabold text-[#C86D2D]">
                      {formatINR(order.subtotal)}
                    </p>
                    <select
                      value={order.status}
                      onChange={(e) =>
                        onUpdateOrderStatus(order.id, e.target.value as OrderStatus)
                      }
                      className="mt-1 rounded-xl border border-[#EADBC8] bg-[#FFFBF5] px-2.5 py-1 text-xs font-bold text-[#2C1810]"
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
                      <span>
                        <strong>{item.quantity}×</strong> {item.productName} ({item.weightLabel},{' '}
                        {item.selectedFlavor}, {item.selectedEggOption})
                        {item.cakeMessage ? ` — "${item.cakeMessage}"` : ''}
                      </span>
                      <span className="font-bold">{formatINR(item.unitPrice * item.quantity)}</span>
                    </div>
                  ))}
                  {order.notes && (
                    <p className="pt-1 text-[11px] italic text-[#7B5E4E]">Note: {order.notes}</p>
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
        <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <form
            onSubmit={handleSaveSettingsSubmit}
            className="space-y-4 rounded-3xl border border-[#EADBC8] bg-white p-4 shadow-xs sm:p-6 lg:col-span-8"
          >
            <h2 className="font-display text-lg font-bold text-[#2C1810]">
              Shop Details &amp; WhatsApp Receiver Number
            </h2>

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
                  Owner WhatsApp Number (with 91 country code)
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
                <p className="mt-1 text-[11px] text-[#7B5E4E]">
                  Orders open: <code>wa.me/{cleanWhatsAppDigits(draftSettings.whatsappNumber)}</code>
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

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                <label className="text-xs font-bold text-[#2C1810]">Owner Admin PIN</label>
                <input
                  type="text"
                  value={draftSettings.adminPin}
                  onChange={(e) =>
                    setDraftSettings((s) => ({ ...s, adminPin: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-[#EADBC8] bg-[#FFFBF5] px-3 py-2.5 text-sm font-bold"
                />
              </div>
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

            <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-[#EADBC8] bg-[#FFFBF5] px-3.5 py-3">
              <div>
                <p className="text-xs font-extrabold text-[#2C1810]">
                  Home Delivery Option
                </p>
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
                className="h-4 w-4 accent-[#C86D2D]"
              />
            </label>

            {settingsSavedMsg && (
              <div className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800">
                {settingsSavedMsg}
              </div>
            )}

            <button
              type="submit"
              className="h-11 rounded-2xl bg-[#2C1810] px-6 text-xs font-extrabold text-white hover:bg-[#C86D2D]"
            >
              Save Shop Settings
            </button>
          </form>

          {/* Backup & Restore Card */}
          <div className="space-y-4 rounded-3xl border border-[#EADBC8] bg-white p-4 shadow-xs sm:p-6 lg:col-span-4">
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
