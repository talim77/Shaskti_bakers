import { useEffect, useState } from 'react';
import { ImagePlus, Plus, Sparkles, Trash2, Upload, X } from 'lucide-react';
import { CURATED_IMAGES } from '../data/initialData';
import { DietaryOption, Product, WeightOption, WeightUnit } from '../types/bakery';
import { compressImageFile } from '../utils/image';
import { isValidImageUrl, sanitizeImageUrl } from '../utils/security';

interface AdminProductFormProps {
  open: boolean;
  editingProduct: Product | null;
  categories: string[];
  onClose: () => void;
  onSave: (product: Product, newCategoryIfAny?: string) => void;
}

const COMMON_FLAVORS = [
  'Chocolate Truffle',
  'Black Forest',
  'White Forest',
  'Butterscotch',
  'Pineapple',
  'Red Velvet',
  'Strawberry',
  'Vanilla',
  'Blueberry',
  'Mango',
  'Rasmalai',
  'Kaju Katli Fusion',
];

const SHAPES = ['Round', 'Heart', 'Square', '2-Tier', 'Photo Cake', 'Pinata', 'Standard'];
const PREP_TIMES = [
  'Instant Pickup',
  'Ready in 45 mins',
  'Ready in 1 hr',
  '2–3 hrs notice',
  '1 day pre-order',
];
const WEIGHT_UNITS: WeightUnit[] = ['g', 'kg', 'pc', 'pack', 'ml', 'L'];

function createDefaultWeight(value = 500, unit: WeightUnit = 'g', price = 380): WeightOption {
  return {
    id: `w-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    value,
    unit,
    label: `${value} ${unit}`,
    price,
    serves: value === 500 && unit === 'g' ? '4–6 guests' : undefined,
  };
}

export function AdminProductForm({
  open,
  editingProduct,
  categories,
  onClose,
  onSave,
}: AdminProductFormProps) {
  const [name, setName] = useState('');
  const [hindiName, setHindiName] = useState('');
  const [category, setCategory] = useState(categories[0] || 'Birthday Cakes');
  const [customCategory, setCustomCategory] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState(CURATED_IMAGES[0].url);
  const [weights, setWeights] = useState<WeightOption[]>([
    createDefaultWeight(500, 'g', 400),
    createDefaultWeight(1, 'kg', 750),
  ]);
  const [flavors, setFlavors] = useState<string[]>(['Chocolate Truffle']);
  const [newFlavorInput, setNewFlavorInput] = useState('');
  const [dietary, setDietary] = useState<DietaryOption>('eggless');
  const [shape, setShape] = useState('Round');
  const [prepTime, setPrepTime] = useState('Ready in 1 hr');
  const [allowCustomMessage, setAllowCustomMessage] = useState(true);
  const [customMessageLabel, setCustomMessageLabel] = useState('Name / Message on Cake');
  const [ingredients, setIngredients] = useState('');
  const [badge, setBadge] = useState('');
  const [inStock, setInStock] = useState(true);
  const [featured, setFeatured] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!open) return;
    setUploadError('');
    setFormError('');
    setCustomCategory('');
    setNewFlavorInput('');

    if (editingProduct) {
      setName(editingProduct.name);
      setHindiName(editingProduct.hindiName || '');
      setCategory(editingProduct.category);
      setDescription(editingProduct.description);
      setImage(editingProduct.image);
      setWeights(
        editingProduct.weights.length > 0
          ? editingProduct.weights.map((w) => ({ ...w }))
          : [createDefaultWeight(500, 'g', 400)]
      );
      setFlavors([...editingProduct.flavors]);
      setDietary(editingProduct.dietary);
      setShape(editingProduct.shape || 'Round');
      setPrepTime(editingProduct.prepTime || 'Ready in 1 hr');
      setAllowCustomMessage(editingProduct.allowCustomMessage);
      setCustomMessageLabel(editingProduct.customMessageLabel || 'Name / Message on Cake');
      setIngredients(editingProduct.ingredients || '');
      setBadge(editingProduct.badge || '');
      setInStock(editingProduct.inStock);
      setFeatured(editingProduct.featured);
    } else {
      setName('');
      setHindiName('');
      setCategory(categories[0] || 'Birthday Cakes');
      setDescription('');
      setImage(CURATED_IMAGES[0].url);
      setWeights([
        createDefaultWeight(500, 'g', 400),
        createDefaultWeight(1, 'kg', 750),
      ]);
      setFlavors(['Chocolate Truffle']);
      setDietary('eggless');
      setShape('Round');
      setPrepTime('Ready in 1 hr');
      setAllowCustomMessage(true);
      setCustomMessageLabel('Name / Message on Cake');
      setIngredients('');
      setBadge('Fresh Today');
      setInStock(true);
      setFeatured(false);
    }
  }, [open, editingProduct, categories]);

  if (!open) return null;

  const handleWeightChange = (
    id: string,
    field: keyof WeightOption,
    rawValue: string | number | undefined
  ) => {
    setWeights((prev) =>
      prev.map((w) => {
        if (w.id !== id) return w;
        const updated = { ...w, [field]: rawValue };
        if (field === 'value' || field === 'unit') {
          const val = field === 'value' ? Number(rawValue) || 0 : w.value;
          const unit = field === 'unit' ? (rawValue as WeightUnit) : w.unit;
          updated.label = `${val} ${unit}`;
        }
        return updated;
      })
    );
  };

  const applyStandardCakeWeights = () => {
    setWeights([
      { id: `w-250-${Date.now()}`, value: 250, unit: 'g', label: '250 g', price: 220, serves: '2–3 guests' },
      { id: `w-500-${Date.now()}`, value: 500, unit: 'g', label: '500 g', price: 400, serves: '4–6 guests' },
      { id: `w-1k-${Date.now()}`, value: 1, unit: 'kg', label: '1 kg', price: 750, serves: '8–12 guests' },
      { id: `w-2k-${Date.now()}`, value: 2, unit: 'kg', label: '2 kg', price: 1450, serves: '16–22 guests' },
    ]);
  };

  const toggleFlavor = (flavor: string) => {
    setFlavors((prev) =>
      prev.includes(flavor) ? prev.filter((f) => f !== flavor) : [...prev, flavor]
    );
  };

  const addCustomFlavor = () => {
    const clean = newFlavorInput.trim();
    if (!clean) return;
    if (!flavors.includes(clean)) {
      setFlavors((prev) => [...prev, clean]);
    }
    setNewFlavorInput('');
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    try {
      const compressed = await compressImageFile(file);
      setImage(compressed);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Failed to upload image.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!name.trim()) {
      setFormError('Please enter a product or cake name.');
      return;
    }

    const validWeights = weights.filter((w) => w.value > 0 && w.price > 0);
    if (validWeights.length === 0) {
      setFormError('Please add at least one weight/pack option with a valid price (> ₹0).');
      return;
    }

    const finalCategory = customCategory.trim() || category;
    const rawImage = image.trim() || CURATED_IMAGES[0].url;
    if (!isValidImageUrl(rawImage)) {
      setFormError('Please enter a valid https://, http://, images/ path, or uploaded photo.');
      return;
    }

    const product: Product = {
      id: editingProduct?.id ?? `prod-${Date.now()}`,
      name: name.trim(),
      hindiName: hindiName.trim() || undefined,
      category: finalCategory,
      description:
        description.trim() ||
        `Freshly prepared ${name.trim()} available in custom weights and flavors at Shakti Bakers.`,
      image: sanitizeImageUrl(rawImage, CURATED_IMAGES[0].url),
      weights: validWeights.map((w) => ({
        ...w,
        label: w.label.trim() || `${w.value} ${w.unit}`,
      })),
      flavors: flavors.length > 0 ? flavors : ['Classic'],
      dietary,
      shape,
      prepTime,
      allowCustomMessage,
      customMessageLabel: allowCustomMessage ? customMessageLabel.trim() : undefined,
      ingredients: ingredients.trim() || undefined,
      badge: badge.trim() || undefined,
      rating: editingProduct?.rating ?? 4.9,
      inStock,
      featured,
      createdAt: editingProduct?.createdAt ?? new Date().toISOString(),
    };

    onSave(product, customCategory.trim() || undefined);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={editingProduct ? 'Edit Cake or Product' : 'Add New Cake or Product'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[94dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-[#FFFBF5] shadow-2xl sm:rounded-3xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#EADBC8] bg-[#2C1810] px-4 py-3.5 text-white sm:px-6">
          <div>
            <h2 className="font-display text-base font-bold sm:text-lg">
              {editingProduct ? 'Edit Cake / Product' : 'List New Cake / Bakery Product'}
            </h2>
            <p className="text-[11px] text-[#EADBC8]">
              Set weight in kg or grams, flavors, ₹ prices, eggless option &amp; photo
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close editor"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6">
          {/* Basic Details */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-bold text-[#2C1810]">Cake / Product Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Belgian Chocolate Truffle Cake"
                className="mt-1 w-full rounded-xl border border-[#EADBC8] bg-white px-3 py-2.5 text-sm focus:border-[#C86D2D] focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#2C1810]">
                Hindi Name / Subtitle (Optional)
              </label>
              <input
                type="text"
                value={hindiName}
                onChange={(e) => setHindiName(e.target.value)}
                placeholder="e.g. चॉकलेट ट्रफल केक"
                className="mt-1 w-full rounded-xl border border-[#EADBC8] bg-white px-3 py-2.5 text-sm focus:border-[#C86D2D] focus:outline-none"
              />
            </div>
          </div>

          {/* Category + Custom Category */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-bold text-[#2C1810]">Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#EADBC8] bg-white px-3 py-2.5 text-sm focus:border-[#C86D2D] focus:outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-[#2C1810]">
                Or Create New Category (Optional)
              </label>
              <input
                type="text"
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                placeholder="e.g. Wedding Cakes, Ice Cream"
                className="mt-1 w-full rounded-xl border border-[#EADBC8] bg-white px-3 py-2.5 text-sm focus:border-[#C86D2D] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-[#2C1810]">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe sponge, frosting, layers, crunch, or celebration use..."
              className="mt-1 w-full rounded-xl border border-[#EADBC8] bg-white px-3 py-2 text-sm focus:border-[#C86D2D] focus:outline-none"
            />
          </div>

          {/* Weight & Price Variants */}
          <div className="rounded-2xl border border-[#EADBC8] bg-white p-3.5 sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#2C1810]">
                  Weight / Pack Options &amp; Prices *
                </h3>
                <p className="text-[11px] text-[#7B5E4E]">
                  Set weight in grams (g), kilograms (kg), pieces (pc), or packs
                </p>
              </div>
              <button
                type="button"
                onClick={applyStandardCakeWeights}
                className="inline-flex items-center gap-1 rounded-xl bg-[#F7EFE5] px-2.5 py-1.5 text-[11px] font-bold text-[#8C4A1C] hover:bg-[#EADBC8]"
              >
                <Sparkles className="h-3 w-3" />
                <span>250g / 500g / 1kg / 2kg Preset</span>
              </button>
            </div>

            <div className="mt-3 space-y-2.5">
              {weights.map((w) => (
                <div
                  key={w.id}
                  className="grid grid-cols-12 items-end gap-2 rounded-2xl border border-[#F7EFE5] bg-[#FFFBF5] p-2.5"
                >
                  <div className="col-span-4 sm:col-span-2">
                    <label className="text-[10px] font-bold text-[#6B4F3F]">Qty / Wt</label>
                    <input
                      type="number"
                      step="any"
                      min="0.1"
                      value={w.value}
                      onChange={(e) =>
                        handleWeightChange(w.id, 'value', parseFloat(e.target.value) || 0)
                      }
                      className="mt-0.5 w-full rounded-lg border border-[#EADBC8] bg-white px-2 py-1.5 text-xs font-bold"
                    />
                  </div>

                  <div className="col-span-4 sm:col-span-2">
                    <label className="text-[10px] font-bold text-[#6B4F3F]">Unit</label>
                    <select
                      value={w.unit}
                      onChange={(e) => handleWeightChange(w.id, 'unit', e.target.value)}
                      className="mt-0.5 w-full rounded-lg border border-[#EADBC8] bg-white px-2 py-1.5 text-xs font-bold"
                    >
                      {WEIGHT_UNITS.map((unit) => (
                        <option key={unit} value={unit}>
                          {unit}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-span-4 sm:col-span-3">
                    <label className="text-[10px] font-bold text-[#6B4F3F]">Price (₹) *</label>
                    <input
                      type="number"
                      min="1"
                      value={w.price}
                      onChange={(e) =>
                        handleWeightChange(w.id, 'price', parseInt(e.target.value, 10) || 0)
                      }
                      className="mt-0.5 w-full rounded-lg border border-[#EADBC8] bg-white px-2 py-1.5 text-xs font-extrabold text-[#C86D2D]"
                    />
                  </div>

                  <div className="col-span-5 sm:col-span-2">
                    <label className="text-[10px] font-bold text-[#6B4F3F]">MRP ₹ (opt)</label>
                    <input
                      type="number"
                      min="0"
                      value={w.originalPrice ?? ''}
                      onChange={(e) =>
                        handleWeightChange(
                          w.id,
                          'originalPrice',
                          e.target.value ? parseInt(e.target.value, 10) : undefined
                        )
                      }
                      placeholder="480"
                      className="mt-0.5 w-full rounded-lg border border-[#EADBC8] bg-white px-2 py-1.5 text-xs"
                    />
                  </div>

                  <div className="col-span-5 sm:col-span-2">
                    <label className="text-[10px] font-bold text-[#6B4F3F]">Serves / Note</label>
                    <input
                      type="text"
                      value={w.serves ?? ''}
                      onChange={(e) => handleWeightChange(w.id, 'serves', e.target.value)}
                      placeholder="4–6 guests"
                      className="mt-0.5 w-full rounded-lg border border-[#EADBC8] bg-white px-2 py-1.5 text-xs"
                    />
                  </div>

                  <div className="col-span-2 flex justify-end sm:col-span-1">
                    <button
                      type="button"
                      disabled={weights.length <= 1}
                      onClick={() =>
                        setWeights((prev) => prev.filter((item) => item.id !== w.id))
                      }
                      aria-label="Remove weight option"
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-[#9C8272] hover:bg-red-50 hover:text-red-600 disabled:opacity-30"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setWeights((prev) => [...prev, createDefaultWeight(1, 'kg', 700)])}
              className="mt-2.5 inline-flex items-center gap-1 rounded-xl border border-dashed border-[#C86D2D] px-3 py-1.5 text-xs font-bold text-[#C86D2D] hover:bg-[#C86D2D]/5"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Another Weight / Pack</span>
            </button>
          </div>

          {/* Flavors */}
          <div className="rounded-2xl border border-[#EADBC8] bg-white p-3.5 sm:p-4">
            <label className="text-xs font-extrabold uppercase tracking-wider text-[#2C1810]">
              Available Flavors
            </label>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {COMMON_FLAVORS.map((flavor) => {
                const active = flavors.includes(flavor);
                return (
                  <button
                    key={flavor}
                    type="button"
                    onClick={() => toggleFlavor(flavor)}
                    className={`rounded-xl border px-2.5 py-1 text-[11px] font-bold transition ${
                      active
                        ? 'border-[#2C1810] bg-[#2C1810] text-white'
                        : 'border-[#EADBC8] bg-[#FFFBF5] text-[#5C4033]'
                    }`}
                  >
                    {active ? '✓ ' : '+ '}
                    {flavor}
                  </button>
                );
              })}
              {flavors
                .filter((f) => !COMMON_FLAVORS.includes(f))
                .map((customF) => (
                  <button
                    key={customF}
                    type="button"
                    onClick={() => toggleFlavor(customF)}
                    className="rounded-xl border border-[#C86D2D] bg-[#C86D2D] px-2.5 py-1 text-[11px] font-bold text-white"
                  >
                    ✓ {customF} ×
                  </button>
                ))}
            </div>

            <div className="mt-2.5 flex min-w-0 gap-2">
              <input
                type="text"
                value={newFlavorInput}
                onChange={(e) => setNewFlavorInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCustomFlavor();
                  }
                }}
                placeholder="Add custom flavor (e.g. Paan Masala)"
                className="min-w-0 flex-1 rounded-xl border border-[#EADBC8] bg-[#FFFBF5] px-3 py-2 text-xs focus:border-[#C86D2D] focus:outline-none"
              />
              <button
                type="button"
                onClick={addCustomFlavor}
                className="rounded-xl bg-[#F7EFE5] px-3 py-2 text-xs font-bold text-[#2C1810] hover:bg-[#EADBC8]"
              >
                Add
              </button>
            </div>
          </div>

          {/* Dietary, Shape, Prep Time & Details */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="text-xs font-bold text-[#2C1810]">Eggless / Egg</label>
              <select
                value={dietary}
                onChange={(e) => setDietary(e.target.value as DietaryOption)}
                className="mt-1 w-full rounded-xl border border-[#EADBC8] bg-white px-3 py-2.5 text-xs font-bold"
              >
                <option value="eggless">100% Eggless (Veg)</option>
                <option value="both">Both (Customer Chooses)</option>
                <option value="egg">Contains Egg</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-[#2C1810]">Shape / Format</label>
              <select
                value={shape}
                onChange={(e) => setShape(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#EADBC8] bg-white px-3 py-2.5 text-xs font-bold"
              >
                {SHAPES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-[#2C1810]">Preparation Time</label>
              <select
                value={prepTime}
                onChange={(e) => setPrepTime(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#EADBC8] bg-white px-3 py-2.5 text-xs font-bold"
              >
                {PREP_TIMES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-bold text-[#2C1810]">
                Key Ingredients / Highlights
              </label>
              <input
                type="text"
                value={ingredients}
                onChange={(e) => setIngredients(e.target.value)}
                placeholder="e.g. Fresh cream, Belgian cocoa, roasted nuts"
                className="mt-1 w-full rounded-xl border border-[#EADBC8] bg-white px-3 py-2.5 text-sm focus:border-[#C86D2D] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#2C1810]">Highlight Badge (Optional)</label>
              <input
                type="text"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                placeholder="Bestseller, Chef Special, New, Value Pick"
                className="mt-1 w-full rounded-xl border border-[#EADBC8] bg-white px-3 py-2.5 text-sm focus:border-[#C86D2D] focus:outline-none"
              />
            </div>
          </div>

          {/* Toggles */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-[#EADBC8] bg-white px-3.5 py-2.5 text-xs font-bold text-[#2C1810]">
              <span>Allow Cake Message</span>
              <input
                type="checkbox"
                checked={allowCustomMessage}
                onChange={(e) => setAllowCustomMessage(e.target.checked)}
                className="h-4 w-4 accent-[#C86D2D]"
              />
            </label>
            <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-[#EADBC8] bg-white px-3.5 py-2.5 text-xs font-bold text-[#2C1810]">
              <span>Currently In Stock</span>
              <input
                type="checkbox"
                checked={inStock}
                onChange={(e) => setInStock(e.target.checked)}
                className="h-4 w-4 accent-emerald-600"
              />
            </label>
            <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-[#EADBC8] bg-white px-3.5 py-2.5 text-xs font-bold text-[#2C1810]">
              <span>Mark as Featured</span>
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="h-4 w-4 accent-amber-500"
              />
            </label>
          </div>

          {/* Product Photo */}
          <div className="rounded-2xl border border-[#EADBC8] bg-white p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#2C1810]">
                <ImagePlus className="h-4 w-4 text-[#C86D2D]" />
                Product Image
              </span>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#2C1810] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#4A2C20]">
                <Upload className="h-3.5 w-3.5" />
                <span>Upload Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            </div>

            {uploadError && <p className="mt-1 text-xs text-red-600">{uploadError}</p>}

            <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
              <img
                src={sanitizeImageUrl(image, CURATED_IMAGES[0].url)}
                alt="Preview"
                className="h-20 w-20 shrink-0 rounded-2xl border border-[#EADBC8] object-cover"
              />
              <div className="min-w-0 flex-1 space-y-2">
                <input
                  type="text"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="Paste image URL or select preset below"
                  className="w-full rounded-xl border border-[#EADBC8] bg-[#FFFBF5] px-3 py-2 text-xs focus:border-[#C86D2D] focus:outline-none"
                />
                <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                  {CURATED_IMAGES.map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => setImage(preset.url)}
                      className={`shrink-0 overflow-hidden rounded-xl border-2 transition ${
                        image === preset.url
                          ? 'border-[#C86D2D] ring-2 ring-[#C86D2D]/20'
                          : 'border-transparent opacity-75 hover:opacity-100'
                      }`}
                      title={preset.label}
                    >
                      <img
                        src={preset.url}
                        alt={preset.label}
                        className="h-10 w-10 object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {formError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700">
              {formError}
            </div>
          )}

          <div className="flex gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-2xl border border-[#EADBC8] bg-white py-3 text-xs font-bold text-[#4A2C20]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-2 rounded-2xl bg-[#C86D2D] px-6 py-3 text-xs font-extrabold text-white shadow-md hover:bg-[#B25C21]"
            >
              {editingProduct ? 'Save Changes' : 'Publish to Storefront'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
