import { FormEvent, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Edit3,
  FolderPlus,
  Layers,
  PackageCheck,
  Plus,
  RotateCcw,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import {
  Category,
  Drink,
  OrderRecord,
  OrderStatus,
  PRESET_DRINK_IMAGES,
} from '../data/drinks';
import { DrinkImage } from './DrinkImage';
import { Navbar } from './Navbar';

interface DashboardViewProps {
  categories: Category[];
  drinks: Drink[];
  orders: OrderRecord[];
  cartCount: number;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onDeleteOrder: (orderId: string) => void;
  onTrackOrderById: (orderId: string) => void;
  onSaveProduct: (product: Omit<Drink, 'id'> & { id?: string }) => void;
  onDeleteProduct: (productId: string) => void;
  onSaveCategory: (category: Omit<Category, 'id' | 'slug'> & { id?: string }) => void;
  onDeleteCategory: (categoryId: string) => void;
  onResetAllData: () => void;
  onNavigateHome: () => void;
  onNavigateProducts: (categorySlug?: string) => void;
  onOpenBag: () => void;
  onNavigateTrack: () => void;
}

type DashboardTab = 'orders' | 'products' | 'categories';

const HALO_OPTIONS = [
  { label: 'Pistachio Sage', halo: 'bg-halo-pistachio', checkout: 'bg-halo-pistachio/60' },
  { label: 'Cocoa Espresso', halo: 'bg-halo-cocoa', checkout: 'bg-halo-cocoa/70' },
  { label: 'Caramel Amber', halo: 'bg-halo-caramel', checkout: 'bg-halo-caramel/70' },
  { label: 'Blue Mojito', halo: 'bg-[#CFE3EC]', checkout: 'bg-[#CFE3EC]/70' },
  { label: 'Ruby Berry', halo: 'bg-halo-ruby', checkout: 'bg-halo-ruby/60' },
  { label: 'Golden Cream', halo: 'bg-halo-golden', checkout: 'bg-halo-golden/80' },
  { label: 'Vanilla Oat', halo: 'bg-halo-vanilla', checkout: 'bg-halo-vanilla/80' },
];

const ORDER_STATUS_OPTIONS: Array<{ value: OrderStatus; label: string; badgeClass: string }> = [
  { value: 'received', label: 'Received', badgeClass: 'bg-[#EFE3A4] text-[#2B160E]' },
  { value: 'preparing', label: 'Layering', badgeClass: 'bg-[#CFE3EC] text-[#0A2638]' },
  { value: 'ready', label: 'Ready', badgeClass: 'bg-[#C9E0DA] text-[#1C3622]' },
  { value: 'completed', label: 'Completed', badgeClass: 'bg-[#2E6F40] text-white' },
  { value: 'cancelled', label: 'Cancelled', badgeClass: 'bg-[#BA1A1A]/15 text-[#BA1A1A]' },
];

export function DashboardView({
  categories,
  drinks,
  orders,
  cartCount,
  onUpdateOrderStatus,
  onDeleteOrder,
  onTrackOrderById,
  onSaveProduct,
  onDeleteProduct,
  onSaveCategory,
  onDeleteCategory,
  onResetAllData,
  onNavigateHome,
  onNavigateProducts,
  onOpenBag,
  onNavigateTrack,
}: DashboardViewProps) {
  const [tab, setTab] = useState<DashboardTab>('orders');
  const [orderFilter, setOrderFilter] = useState<'all' | OrderStatus>('all');
  const [productCategoryFilter, setProductCategoryFilter] = useState<string>(
    categories[0]?.id ?? ''
  );

  // Product Form State
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [prodName, setProdName] = useState('');
  const [prodCategoryId, setProdCategoryId] = useState(categories[0]?.id ?? '');
  const [prodPrice, setProdPrice] = useState('28');
  const [prodSize, setProdSize] = useState('16oz grande');
  const [prodNotes, setProdNotes] = useState('');
  const [prodImage, setProdImage] = useState(PRESET_DRINK_IMAGES[0].url);
  const [prodHaloIndex, setProdHaloIndex] = useState(0);

  // Category Form State
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [catName, setCatName] = useState('');
  const [catSubtitle, setCatSubtitle] = useState('');
  const [catDescription, setCatDescription] = useState('');
  const [catCoverImage, setCatCoverImage] = useState(PRESET_DRINK_IMAGES[0].url);
  const [catHaloIndex, setCatHaloIndex] = useState(0);

  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const flashNotice = (msg: string) => {
    setSavedNotice(msg);
    window.setTimeout(() => setSavedNotice(null), 2400);
  };

  const activeOrdersCount = orders.filter(
    (o) => o.status === 'received' || o.status === 'preparing' || o.status === 'ready'
  ).length;
  const totalRevenue = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((acc, o) => acc + o.total, 0);

  const filteredOrders =
    orderFilter === 'all' ? orders : orders.filter((o) => o.status === orderFilter);

  const selectedProdCategory =
    categories.find((c) => c.id === productCategoryFilter) ?? categories[0];
  const filteredProducts = selectedProdCategory
    ? drinks.filter((d) => d.categoryId === selectedProdCategory.id)
    : drinks;

  const startEditProduct = (drink: Drink) => {
    setEditingProductId(drink.id);
    setProdName(drink.name);
    setProdCategoryId(drink.categoryId);
    setProdPrice(String(drink.price));
    setProdSize(drink.size);
    setProdNotes(drink.notes);
    setProdImage(drink.image);
    const haloIdx = HALO_OPTIONS.findIndex((h) => h.halo === drink.haloClass);
    setProdHaloIndex(haloIdx >= 0 ? haloIdx : 0);
  };

  const resetProductForm = () => {
    setEditingProductId(null);
    setProdName('');
    setProdCategoryId(selectedProdCategory?.id ?? categories[0]?.id ?? '');
    setProdPrice('28');
    setProdSize('16oz grande');
    setProdNotes('');
    setProdImage(PRESET_DRINK_IMAGES[0].url);
    setProdHaloIndex(0);
  };

  const handleSubmitProduct = (e: FormEvent) => {
    e.preventDefault();
    if (!prodName.trim()) return;
    const targetCatId = prodCategoryId || categories[0]?.id;
    if (!targetCatId) return;
    const halo = HALO_OPTIONS[prodHaloIndex] ?? HALO_OPTIONS[0];
    const parsedPrice = Math.max(1, Number(prodPrice) || 28);
    const notesText = prodNotes.trim() || 'crafted to order with signature foam';

    onSaveProduct({
      id: editingProductId ?? undefined,
      categoryId: targetCatId,
      name: prodName.trim(),
      shortName: prodName.trim(),
      price: parsedPrice,
      size: prodSize.trim() || '16oz grande',
      notes: notesText,
      shortNotes: notesText.split(',').slice(0, 2).join(',').trim(),
      haloClass: halo.halo,
      checkoutHaloClass: halo.checkout,
      image: prodImage.trim() || PRESET_DRINK_IMAGES[0].url,
      alt: `${prodName.trim()} drink at Black Silence Co.`,
    });

    setProductCategoryFilter(targetCatId);
    flashNotice(editingProductId ? 'Product updated' : 'New product added');
    resetProductForm();
  };

  const startEditCategory = (cat: Category) => {
    setEditingCategoryId(cat.id);
    setCatName(cat.name);
    setCatSubtitle(cat.subtitle);
    setCatDescription(cat.description);
    setCatCoverImage(cat.coverImage);
    const haloIdx = HALO_OPTIONS.findIndex((h) => h.halo === cat.haloClass);
    setCatHaloIndex(haloIdx >= 0 ? haloIdx : 0);
  };

  const resetCategoryForm = () => {
    setEditingCategoryId(null);
    setCatName('');
    setCatSubtitle('');
    setCatDescription('');
    setCatCoverImage(PRESET_DRINK_IMAGES[0].url);
    setCatHaloIndex(0);
  };

  const handleSubmitCategory = (e: FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    const halo = HALO_OPTIONS[catHaloIndex] ?? HALO_OPTIONS[0];

    onSaveCategory({
      id: editingCategoryId ?? undefined,
      name: catName.trim(),
      subtitle: catSubtitle.trim() || 'Signature curation',
      description:
        catDescription.trim() || 'Cold & warm craft creations poured to order.',
      haloClass: halo.halo,
      coverImage: catCoverImage.trim() || PRESET_DRINK_IMAGES[0].url,
    });

    flashNotice(editingCategoryId ? 'Category updated' : 'Category created');
    resetCategoryForm();
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface pt-[74px]">
      <Navbar
        variant="light"
        activeRoute="dashboard"
        cartCount={cartCount}
        onNavigateHome={onNavigateHome}
        onNavigateProducts={onNavigateProducts}
        onNavigateTrack={onNavigateTrack}
        onNavigateDashboard={() => undefined}
        onOpenBag={onOpenBag}
      />

      {/* Dashboard Header & KPI Strip */}
      <section className="w-full border-b border-light-outline-variant bg-light-surface-container-low/80">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 py-8 flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <button
                type="button"
                onClick={onNavigateHome}
                className="inline-flex items-center gap-1.5 font-label text-[12px] uppercase tracking-[0.16em] text-light-on-surface-variant hover:text-light-primary mb-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Return to storefront</span>
              </button>
              <h1 className="font-display text-[36px] leading-[46px] md:text-[48px] md:leading-[60px] font-normal text-light-on-surface">
                Studio Dashboard
              </h1>
              <p className="font-body text-[15px] text-light-on-surface-variant">
                Manage incoming orders, update live tracking status, and curate categories and drinks.
              </p>
            </div>

            <div className="flex items-center gap-3">
              {savedNotice && (
                <span className="px-4 py-2 rounded-full bg-success text-white font-label text-[12px] inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  {savedNotice}
                </span>
              )}
              <button
                type="button"
                onClick={() => {
                  onResetAllData();
                  flashNotice('Store data restored to defaults');
                }}
                className="px-4 py-2.5 rounded-full border border-light-outline-variant hover:bg-light-surface-container font-label text-[12px] uppercase tracking-[0.12em] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset Defaults</span>
              </button>
            </div>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-light-surface border border-light-outline-variant p-4">
              <span className="font-label text-[11px] uppercase tracking-[0.16em] text-light-on-surface-variant">
                Active Orders
              </span>
              <p className="font-headline text-[28px] mt-1 tabular-nums">{activeOrdersCount}</p>
            </div>
            <div className="rounded-2xl bg-light-surface border border-light-outline-variant p-4">
              <span className="font-label text-[11px] uppercase tracking-[0.16em] text-light-on-surface-variant">
                Total Revenue
              </span>
              <p className="font-headline text-[28px] mt-1 tabular-nums">{totalRevenue}dh</p>
            </div>
            <div className="rounded-2xl bg-light-surface border border-light-outline-variant p-4">
              <span className="font-label text-[11px] uppercase tracking-[0.16em] text-light-on-surface-variant">
                Categories
              </span>
              <p className="font-headline text-[28px] mt-1 tabular-nums">{categories.length}</p>
            </div>
            <div className="rounded-2xl bg-light-surface border border-light-outline-variant p-4">
              <span className="font-label text-[11px] uppercase tracking-[0.16em] text-light-on-surface-variant">
                Menu Drinks
              </span>
              <p className="font-headline text-[28px] mt-1 tabular-nums">{drinks.length}</p>
            </div>
          </div>

          {/* Section Switcher Tabs */}
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Dashboard sections">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'orders'}
              onClick={() => setTab('orders')}
              className={`px-5 py-2.5 rounded-full font-headline text-[13px] uppercase tracking-[0.14em] inline-flex items-center gap-2 border transition-colors cursor-pointer ${
                tab === 'orders'
                  ? 'bg-light-primary text-light-on-primary border-light-primary'
                  : 'bg-light-surface border-light-outline-variant hover:border-light-primary/60'
              }`}
            >
              <PackageCheck className="w-4 h-4" aria-hidden="true" />
              <span>Orders ({orders.length})</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={tab === 'products'}
              onClick={() => setTab('products')}
              className={`px-5 py-2.5 rounded-full font-headline text-[13px] uppercase tracking-[0.14em] inline-flex items-center gap-2 border transition-colors cursor-pointer ${
                tab === 'products'
                  ? 'bg-light-primary text-light-on-primary border-light-primary'
                  : 'bg-light-surface border-light-outline-variant hover:border-light-primary/60'
              }`}
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span>Products ({drinks.length})</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={tab === 'categories'}
              onClick={() => setTab('categories')}
              className={`px-5 py-2.5 rounded-full font-headline text-[13px] uppercase tracking-[0.14em] inline-flex items-center gap-2 border transition-colors cursor-pointer ${
                tab === 'categories'
                  ? 'bg-light-primary text-light-on-primary border-light-primary'
                  : 'bg-light-surface border-light-outline-variant hover:border-light-primary/60'
              }`}
            >
              <Layers className="w-4 h-4" aria-hidden="true" />
              <span>Categories ({categories.length})</span>
            </button>
          </div>
        </div>
      </section>

      <main className="flex-1 w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 py-8 md:py-10">
        {/* TAB 1: ORDERS CONTROL */}
        {tab === 'orders' && (
          <div className="flex flex-col gap-6">
            <div className="flex flex-wrap items-center gap-2">
              {(['all', 'received', 'preparing', 'ready', 'completed', 'cancelled'] as const).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setOrderFilter(st)}
                    className={`px-4 py-1.5 rounded-full font-label text-[12px] uppercase tracking-[0.12em] border cursor-pointer ${
                      orderFilter === st
                        ? 'bg-light-primary text-light-on-primary border-light-primary'
                        : 'bg-light-surface-container-low border-light-outline-variant hover:border-light-primary/60'
                    }`}
                  >
                    {st}
                  </button>
                )
              )}
            </div>

            {filteredOrders.length === 0 ? (
              <div className="rounded-3xl border border-light-outline-variant bg-light-surface-container-low p-10 text-center">
                <p className="font-headline text-[18px]">No orders in this status yet.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredOrders.map((order) => {
                  const statusMeta =
                    ORDER_STATUS_OPTIONS.find((s) => s.value === order.status) ??
                    ORDER_STATUS_OPTIONS[0];
                  return (
                    <article
                      key={order.id}
                      className="rounded-3xl bg-light-surface-container-low border border-light-outline-variant p-6 flex flex-col gap-4"
                    >
                      <div className="flex items-start justify-between gap-3 border-b border-light-outline-variant pb-4">
                        <div>
                          <div className="flex items-center gap-2.5">
                            <span className="font-headline text-[20px] tracking-[0.08em] tabular-nums">
                              #{order.id}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-full font-label text-[11px] uppercase tracking-wider ${statusMeta.badgeClass}`}
                            >
                              {statusMeta.label}
                            </span>
                          </div>
                          <p className="font-body text-[14px] text-light-on-surface mt-1">
                            {order.customerName} · {order.phone}
                          </p>
                          <p className="font-label text-[12px] text-light-on-surface-variant">
                            {order.mode === 'pickup' ? 'Pickup' : 'Delivery'} · {order.scheduledDay} at{' '}
                            {order.scheduledTime} — {order.address}
                          </p>
                          {order.notes && (
                            <p className="font-body text-[13px] text-light-primary mt-1">
                              Note: "{order.notes}"
                            </p>
                          )}
                        </div>
                        <span className="font-headline text-[22px] tabular-nums shrink-0">
                          {order.total}dh
                        </span>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        {order.items.map((item) => (
                          <div
                            key={item.drinkId}
                            className="flex items-center justify-between font-body text-[14px]"
                          >
                            <span>
                              {item.quantity}× {item.name}
                            </span>
                            <span className="font-label text-light-on-surface-variant tabular-nums">
                              {item.price * item.quantity}dh
                            </span>
                          </div>
                        ))}
                        {order.cloudFoam && (
                          <p className="font-label text-[12px] text-light-on-surface-variant">
                            + Extra Cloud Foam (+6dh)
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-light-outline-variant">
                        <div className="flex flex-wrap gap-1.5">
                          {ORDER_STATUS_OPTIONS.map((opt) => (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => {
                                onUpdateOrderStatus(order.id, opt.value);
                                flashNotice(`#${order.id} marked ${opt.label}`);
                              }}
                              className={`px-2.5 py-1 rounded-full font-label text-[11px] uppercase tracking-wider border cursor-pointer ${
                                order.status === opt.value
                                  ? 'bg-light-primary text-light-on-primary border-light-primary'
                                  : 'bg-light-surface border-light-outline-variant hover:border-light-primary'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onTrackOrderById(order.id)}
                            className="px-3 py-1 rounded-full border border-light-outline-variant font-label text-[11px] uppercase hover:bg-light-surface-container cursor-pointer"
                          >
                            Track Page
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteOrder(order.id);
                              flashNotice(`Order #${order.id} deleted`);
                            }}
                            aria-label={`Delete order ${order.id}`}
                            className="p-1.5 rounded-full text-light-outline hover:text-error cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: PRODUCTS CONTROL */}
        {tab === 'products' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Create / Edit Product Form */}
            <form
              onSubmit={handleSubmitProduct}
              className="lg:col-span-4 rounded-3xl bg-light-surface-container-low border border-light-outline-variant p-6 flex flex-col gap-4 lg:sticky lg:top-24"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-[18px] uppercase tracking-[0.1em] flex items-center gap-2">
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>{editingProductId ? 'Edit Drink' : 'Add New Drink'}</span>
                </h2>
                {editingProductId && (
                  <button
                    type="button"
                    onClick={resetProductForm}
                    className="font-label text-[12px] underline cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase tracking-[0.14em]">
                  Drink Name *
                </span>
                <input
                  type="text"
                  required
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  placeholder="e.g. Pistachio Matcha Cloud"
                  className="rounded-xl bg-light-surface border border-light-outline-variant px-3.5 py-2 font-body text-[14px]"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase tracking-[0.14em]">
                  Category *
                </span>
                <select
                  value={prodCategoryId}
                  onChange={(e) => setProdCategoryId(e.target.value)}
                  className="rounded-xl bg-light-surface border border-light-outline-variant px-3.5 py-2 font-body text-[14px]"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[11px] uppercase tracking-[0.14em]">
                    Price (dh) *
                  </span>
                  <input
                    type="number"
                    min={1}
                    required
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    className="rounded-xl bg-light-surface border border-light-outline-variant px-3.5 py-2 font-body text-[14px]"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-[11px] uppercase tracking-[0.14em]">
                    Size
                  </span>
                  <input
                    type="text"
                    value={prodSize}
                    onChange={(e) => setProdSize(e.target.value)}
                    placeholder="16oz grande"
                    className="rounded-xl bg-light-surface border border-light-outline-variant px-3.5 py-2 font-body text-[14px]"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase tracking-[0.14em]">
                  Tasting Notes
                </span>
                <input
                  type="text"
                  value={prodNotes}
                  onChange={(e) => setProdNotes(e.target.value)}
                  placeholder="espresso, caramel crunch, cream"
                  className="rounded-xl bg-light-surface border border-light-outline-variant px-3.5 py-2 font-body text-[14px]"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase tracking-[0.14em]">
                  Cup Image Preset
                </span>
                <select
                  value={
                    PRESET_DRINK_IMAGES.some((p) => p.url === prodImage)
                      ? prodImage
                      : 'custom'
                  }
                  onChange={(e) => {
                    if (e.target.value !== 'custom') setProdImage(e.target.value);
                  }}
                  className="rounded-xl bg-light-surface border border-light-outline-variant px-3.5 py-2 font-body text-[14px]"
                >
                  {PRESET_DRINK_IMAGES.map((p) => (
                    <option key={p.label} value={p.url}>
                      {p.label}
                    </option>
                  ))}
                  <option value="custom">Custom Image URL</option>
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase tracking-[0.14em]">
                  Image URL
                </span>
                <input
                  type="text"
                  value={prodImage}
                  onChange={(e) => setProdImage(e.target.value)}
                  className="rounded-xl bg-light-surface border border-light-outline-variant px-3.5 py-2 font-body text-[13px]"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase tracking-[0.14em]">
                  Card Halo Palette
                </span>
                <select
                  value={prodHaloIndex}
                  onChange={(e) => setProdHaloIndex(Number(e.target.value))}
                  className="rounded-xl bg-light-surface border border-light-outline-variant px-3.5 py-2 font-body text-[14px]"
                >
                  {HALO_OPTIONS.map((h, i) => (
                    <option key={h.label} value={i}>
                      {h.label}
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="submit"
                className="w-full py-3 rounded-full bg-light-primary text-light-on-primary font-headline text-[13px] uppercase tracking-[0.14em] hover:opacity-95 cursor-pointer mt-1"
              >
                {editingProductId ? 'Save Changes' : 'Add Product to Category'}
              </button>
            </form>

            {/* Right: Category-filtered Products List */}
            <div className="lg:col-span-8 flex flex-col gap-5">
              <div className="flex flex-wrap items-center gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setProductCategoryFilter(cat.id)}
                    className={`px-3.5 py-1.5 rounded-full font-headline text-[12px] uppercase tracking-[0.1em] border cursor-pointer ${
                      selectedProdCategory?.id === cat.id
                        ? 'bg-light-primary text-light-on-primary border-light-primary'
                        : 'bg-light-surface-container-low border-light-outline-variant hover:border-light-primary/60'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filteredProducts.map((drink) => (
                  <article
                    key={drink.id}
                    className="rounded-2xl bg-light-surface-container-low border border-light-outline-variant p-4 flex items-center gap-4"
                  >
                    <div
                      className={`w-16 h-20 rounded-xl ${drink.checkoutHaloClass} flex items-center justify-center shrink-0`}
                    >
                      <DrinkImage
                        src={drink.image}
                        alt={drink.name}
                        className="h-16 w-auto object-contain"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-headline text-[16px] uppercase tracking-[0.06em] truncate">
                        {drink.name}
                      </p>
                      <p className="font-label text-[12px] text-light-on-surface-variant tabular-nums">
                        {drink.price}dh · {drink.size}
                      </p>
                      <p className="font-body text-[12px] text-light-on-surface-variant truncate mt-0.5">
                        {drink.notes}
                      </p>
                    </div>
                    <div className="flex flex-col gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEditProduct(drink)}
                        aria-label={`Edit ${drink.name}`}
                        className="p-2 rounded-full border border-light-outline-variant hover:bg-light-surface-container cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteProduct(drink.id);
                          flashNotice(`${drink.name} deleted`);
                        }}
                        aria-label={`Delete ${drink.name}`}
                        className="p-2 rounded-full border border-light-outline-variant text-error hover:bg-error/10 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: CATEGORIES CONTROL */}
        {tab === 'categories' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleSubmitCategory}
              className="lg:col-span-4 rounded-3xl bg-light-surface-container-low border border-light-outline-variant p-6 flex flex-col gap-4 lg:sticky lg:top-24"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-[18px] uppercase tracking-[0.1em] flex items-center gap-2">
                  <FolderPlus className="w-4 h-4" aria-hidden="true" />
                  <span>{editingCategoryId ? 'Edit Category' : 'Add Category'}</span>
                </h2>
                {editingCategoryId && (
                  <button
                    type="button"
                    onClick={resetCategoryForm}
                    className="font-label text-[12px] underline cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase tracking-[0.14em]">
                  Category Name *
                </span>
                <input
                  type="text"
                  required
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="e.g. Seasonal Specials"
                  className="rounded-xl bg-light-surface border border-light-outline-variant px-3.5 py-2 font-body text-[14px]"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase tracking-[0.14em]">
                  Subtitle
                </span>
                <input
                  type="text"
                  value={catSubtitle}
                  onChange={(e) => setCatSubtitle(e.target.value)}
                  placeholder="Short editorial tagline"
                  className="rounded-xl bg-light-surface border border-light-outline-variant px-3.5 py-2 font-body text-[14px]"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase tracking-[0.14em]">
                  Description
                </span>
                <textarea
                  rows={2}
                  value={catDescription}
                  onChange={(e) => setCatDescription(e.target.value)}
                  placeholder="Describe this category..."
                  className="rounded-xl bg-light-surface border border-light-outline-variant px-3.5 py-2 font-body text-[14px]"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase tracking-[0.14em]">
                  Cover Cup Preset
                </span>
                <select
                  value={
                    PRESET_DRINK_IMAGES.some((p) => p.url === catCoverImage)
                      ? catCoverImage
                      : 'custom'
                  }
                  onChange={(e) => {
                    if (e.target.value !== 'custom') setCatCoverImage(e.target.value);
                  }}
                  className="rounded-xl bg-light-surface border border-light-outline-variant px-3.5 py-2 font-body text-[14px]"
                >
                  {PRESET_DRINK_IMAGES.map((p) => (
                    <option key={p.label} value={p.url}>
                      {p.label}
                    </option>
                  ))}
                  <option value="custom">Custom URL</option>
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase tracking-[0.14em]">
                  Halo Palette
                </span>
                <select
                  value={catHaloIndex}
                  onChange={(e) => setCatHaloIndex(Number(e.target.value))}
                  className="rounded-xl bg-light-surface border border-light-outline-variant px-3.5 py-2 font-body text-[14px]"
                >
                  {HALO_OPTIONS.map((h, i) => (
                    <option key={h.label} value={i}>
                      {h.label}
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="submit"
                className="w-full py-3 rounded-full bg-light-primary text-light-on-primary font-headline text-[13px] uppercase tracking-[0.14em] hover:opacity-95 cursor-pointer mt-1"
              >
                {editingCategoryId ? 'Save Category' : 'Create Category'}
              </button>
            </form>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {categories.map((cat) => {
                const count = drinks.filter((d) => d.categoryId === cat.id).length;
                return (
                  <article
                    key={cat.id}
                    className="rounded-2xl bg-light-surface-container-low border border-light-outline-variant p-5 flex items-center gap-4"
                  >
                    <div
                      className={`w-16 h-16 rounded-full ${cat.haloClass} flex items-center justify-center shrink-0`}
                    >
                      <DrinkImage
                        src={cat.coverImage}
                        alt={cat.name}
                        className="h-14 w-auto object-contain"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-headline text-[17px] uppercase tracking-[0.06em] truncate">
                        {cat.name}
                      </h3>
                      <p className="font-label text-[12px] text-light-on-surface-variant">
                        {cat.subtitle} · {count} {count === 1 ? 'drink' : 'drinks'}
                      </p>
                      <button
                        type="button"
                        onClick={() => onNavigateProducts(cat.slug)}
                        className="font-label text-[11px] uppercase tracking-wider text-light-primary underline mt-1 cursor-pointer"
                      >
                        View in Menu
                      </button>
                    </div>
                    <div className="flex flex-col gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEditCategory(cat)}
                        aria-label={`Edit ${cat.name}`}
                        className="p-2 rounded-full border border-light-outline-variant hover:bg-light-surface-container cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={categories.length <= 1}
                        onClick={() => {
                          onDeleteCategory(cat.id);
                          flashNotice(`${cat.name} removed`);
                        }}
                        aria-label={`Delete ${cat.name}`}
                        className="p-2 rounded-full border border-light-outline-variant text-error hover:bg-error/10 disabled:opacity-30 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
