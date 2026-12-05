import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  CartItem,
  Category,
  CLOUD_FOAM_PRICE,
  Drink,
  getDrinkById,
} from '../data/drinks';
import { DrinkImage } from './DrinkImage';
import { Navbar } from './Navbar';

interface ProductsViewProps {
  categories: Category[];
  drinks: Drink[];
  activeCategorySlug: string;
  onSelectCategory: (slug: string) => void;
  cart: CartItem[];
  cloudFoamAddon: boolean;
  onToggleCloudFoam: (checked: boolean) => void;
  onAddToCart: (drinkId: string) => void;
  onUpdateQty: (drinkId: string, delta: number) => void;
  onRemoveFromCart: (drinkId: string) => void;
  onOpenOrderModal: () => void;
  onOpenBag: () => void;
  onNavigateTrack: () => void;
  onNavigateHome: () => void;
  onNavigateDashboard: () => void;
}

export function ProductsView({
  categories,
  drinks,
  activeCategorySlug,
  onSelectCategory,
  cart,
  cloudFoamAddon,
  onToggleCloudFoam,
  onAddToCart,
  onUpdateQty,
  onRemoveFromCart,
  onOpenOrderModal,
  onOpenBag,
  onNavigateTrack,
  onNavigateHome,
  onNavigateDashboard,
}: ProductsViewProps) {
  const [bagPulse, setBagPulse] = useState(false);
  const [lastAddedName, setLastAddedName] = useState<string | null>(null);

  const activeCategory =
    categories.find((c) => c.slug === activeCategorySlug) ?? categories[0];

  const categoryDrinks = activeCategory
    ? drinks.filter((d) => d.categoryId === activeCategory.id)
    : [];

  const totalCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = cart.reduce((acc, item) => {
    const drink = getDrinkById(item.drinkId, drinks);
    return acc + drink.price * item.quantity;
  }, 0);
  const total = subtotal + (cloudFoamAddon && totalCount > 0 ? CLOUD_FOAM_PRICE : 0);

  useEffect(() => {
    if (!bagPulse) return;
    const t = window.setTimeout(() => setBagPulse(false), 550);
    return () => window.clearTimeout(t);
  }, [bagPulse]);

  useEffect(() => {
    if (!lastAddedName) return;
    const t = window.setTimeout(() => setLastAddedName(null), 2000);
    return () => window.clearTimeout(t);
  }, [lastAddedName]);

  const handleAddDrink = (drink: Drink) => {
    onAddToCart(drink.id);
    setBagPulse(true);
    setLastAddedName(drink.shortName);
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface pt-[74px]">
      <Navbar
        variant="light"
        activeRoute="products"
        cartCount={totalCount}
        onNavigateHome={onNavigateHome}
        onNavigateProducts={(slug) => {
          if (slug) onSelectCategory(slug);
        }}
        onNavigateTrack={onNavigateTrack}
        onNavigateDashboard={onNavigateDashboard}
        onOpenBag={onOpenBag}
      />

      {/* Top Category Filter Bar — Strictly Category by Category (No "All") */}
      <section className="w-full border-b border-light-outline-variant bg-light-surface-container-low/70">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 py-6 md:py-8 flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <button
                type="button"
                onClick={onNavigateHome}
                className="inline-flex items-center gap-1.5 font-label text-[12px] uppercase tracking-[0.16em] text-light-on-surface-variant hover:text-light-primary w-fit mb-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Back to home</span>
              </button>
              <h1 className="font-display text-[36px] leading-[46px] md:text-[52px] md:leading-[64px] font-normal text-light-on-surface">
                {activeCategory?.name ?? 'Menu'}
              </h1>
              {activeCategory?.description && (
                <p className="font-body text-[15px] text-light-on-surface-variant max-w-2xl">
                  {activeCategory.description}
                </p>
              )}
            </div>

            {lastAddedName && (
              <div
                role="status"
                className="px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-[12px] uppercase tracking-[0.14em] inline-flex items-center gap-2 shadow-md"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#EFE3A4]" aria-hidden="true" />
                <span>{lastAddedName} dropped in your bag</span>
              </div>
            )}
          </div>

          {/* Category Filter Pills — No "ALL" option */}
          <div
            role="tablist"
            aria-label="Filter by drink category"
            className="flex items-center gap-2.5 overflow-x-auto pb-1 no-scrollbar"
          >
            {categories.map((cat) => {
              const isSelected = activeCategory?.id === cat.id;
              const count = drinks.filter((d) => d.categoryId === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => onSelectCategory(cat.slug)}
                  className={`px-4 py-2.5 rounded-full font-headline text-[13px] uppercase tracking-[0.12em] whitespace-nowrap shrink-0 border transition-all cursor-pointer inline-flex items-center gap-2 ${
                    isSelected
                      ? 'bg-light-primary text-light-on-primary border-light-primary shadow-sm'
                      : 'bg-light-surface text-light-on-surface border-light-outline-variant hover:border-light-primary/60'
                  }`}
                >
                  <span>{cat.name}</span>
                  <span
                    className={`text-[11px] font-label tabular-nums px-1.5 py-0.5 rounded-full ${
                      isSelected
                        ? 'bg-[#FAF7F2]/20 text-[#FAF7F2]'
                        : 'bg-light-surface-container text-light-on-surface-variant'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Workspace: LEFT Sticky Bag Panel + RIGHT Category Products Grid */}
      <main className="flex-1 w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 py-8 md:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT SIDE: Live Dropping Bag Panel */}
        <aside
          aria-label="Your order bag"
          className={`lg:col-span-4 lg:sticky lg:top-24 rounded-3xl bg-light-surface-container-low border transition-all duration-300 overflow-hidden shadow-sm order-2 lg:order-1 ${
            bagPulse
              ? 'border-light-primary ring-2 ring-light-primary/25 scale-[1.01]'
              : 'border-light-outline-variant'
          }`}
        >
          <header className="px-6 py-5 border-b border-light-outline-variant flex items-center justify-between gap-3 bg-light-surface-container/40">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-headline text-[18px] uppercase tracking-[0.12em] leading-tight">
                  Your Bag
                </h2>
                <p className="font-label text-[11px] text-light-on-surface-variant tabular-nums">
                  {totalCount} {totalCount === 1 ? 'drink' : 'drinks'} selected
                </p>
              </div>
            </div>
            <span className="font-headline text-[20px] tabular-nums">{total}dh</span>
          </header>

          <div className="p-5 flex flex-col gap-4 max-h-[420px] overflow-y-auto">
            {cart.length === 0 ? (
              <div className="py-10 px-4 text-center flex flex-col items-center gap-2">
                <ShoppingBag
                  className="w-8 h-8 text-light-outline-variant"
                  aria-hidden="true"
                />
                <p className="font-headline text-[15px] uppercase tracking-[0.1em]">
                  Bag is empty
                </p>
                <p className="font-body text-[14px] text-light-on-surface-variant">
                  Tap "Add to bag" on any drink to drop it right here.
                </p>
              </div>
            ) : (
              cart.map((item) => {
                const drink = getDrinkById(item.drinkId, drinks);
                return (
                  <div
                    key={item.drinkId}
                    className="flex items-center justify-between gap-3 pb-3.5 border-b border-light-outline-variant/60 last:border-b-0 last:pb-0"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-12 h-14 rounded-xl ${drink.checkoutHaloClass} flex items-center justify-center shrink-0`}
                      >
                        <DrinkImage
                          src={drink.image}
                          alt={drink.name}
                          fallbackLabel={drink.shortName}
                          className="h-11 w-auto object-contain"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-headline text-[14px] uppercase tracking-[0.06em] truncate">
                          {drink.shortName}
                        </p>
                        <p className="font-label text-[12px] text-light-on-surface-variant tabular-nums">
                          {drink.price}dh × {item.quantity} ={' '}
                          <span className="text-light-on-surface">
                            {drink.price * item.quantity}dh
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.drinkId, -1)}
                        aria-label={`Decrease quantity of ${drink.name}`}
                        className="w-7 h-7 rounded-full border border-light-outline-variant flex items-center justify-center hover:bg-light-surface-container cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <span className="font-label text-[12px] w-5 text-center tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.drinkId, 1)}
                        aria-label={`Increase quantity of ${drink.name}`}
                        className="w-7 h-7 rounded-full border border-light-outline-variant flex items-center justify-center hover:bg-light-surface-container cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveFromCart(item.drinkId)}
                        aria-label={`Remove ${drink.name}`}
                        className="w-7 h-7 rounded-full text-light-outline hover:text-error flex items-center justify-center ml-0.5 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="px-5 py-4 border-t border-light-outline-variant bg-light-surface-container/30 flex flex-col gap-4">
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <div className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={cloudFoamAddon}
                  onChange={(e) => onToggleCloudFoam(e.target.checked)}
                  className="w-4 h-4 rounded border-light-outline text-light-primary focus:ring-light-primary"
                />
                <span className="font-body text-[14px]">Extra Cloud Foam add-on</span>
              </div>
              <span className="font-label text-[12px] text-light-on-surface-variant tabular-nums">
                +{CLOUD_FOAM_PRICE}dh
              </span>
            </label>

            <button
              type="button"
              disabled={cart.length === 0}
              onClick={onOpenOrderModal}
              className="w-full py-3.5 px-6 rounded-full bg-light-primary text-light-on-primary font-headline text-[13px] uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2 hover:opacity-95 disabled:opacity-45 transition-opacity cursor-pointer"
            >
              <span>Order Now · {total}dh</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </aside>

        {/* RIGHT SIDE: Products in the Active Category */}
        <section
          aria-label={`${activeCategory?.name ?? 'Category'} products`}
          className="lg:col-span-8 flex flex-col gap-6 order-1 lg:order-2"
        >
          {categoryDrinks.length === 0 ? (
            <div className="rounded-3xl border border-light-outline-variant bg-light-surface-container-low p-12 text-center">
              <p className="font-display text-[28px] text-light-on-surface">
                No drinks in this category yet
              </p>
              <p className="font-body text-[15px] text-light-on-surface-variant mt-2">
                Add items to "{activeCategory?.name}" inside the Dashboard.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {categoryDrinks.map((drink) => {
                const inBagQty =
                  cart.find((item) => item.drinkId === drink.id)?.quantity ?? 0;

                return (
                  <article
                    key={drink.id}
                    className="group rounded-3xl bg-light-surface-container-low border border-light-outline-variant p-6 flex flex-col justify-between gap-5 transition-all duration-200 hover:border-light-primary/50 hover:shadow-md"
                  >
                    <div className="flex items-center gap-5">
                      <div className="relative w-28 h-36 sm:w-32 sm:h-40 flex items-center justify-center shrink-0">
                        <div
                          className={`w-24 h-24 sm:w-28 sm:h-28 rounded-full ${drink.haloClass} transition-transform duration-300 group-hover:scale-105`}
                        />
                        <DrinkImage
                          src={drink.image}
                          alt={drink.alt}
                          fallbackLabel={drink.shortName}
                          className="absolute inset-0 m-auto h-32 sm:h-36 w-auto object-contain transition-transform duration-300 group-hover:-translate-y-1.5"
                        />
                      </div>

                      <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-label text-[11px] uppercase tracking-[0.14em] text-light-on-surface-variant">
                            {drink.size}
                          </span>
                          <span className="font-headline text-[20px] text-light-primary tabular-nums">
                            {drink.price}dh
                          </span>
                        </div>
                        <h2 className="font-headline text-[20px] leading-[26px] uppercase tracking-[0.06em] text-light-on-surface">
                          {drink.name}
                        </h2>
                        <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant">
                          {drink.notes}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-3 border-t border-light-outline-variant/60">
                      <span className="font-label text-[12px] text-light-on-surface-variant tabular-nums">
                        {inBagQty > 0 ? `${inBagQty} in your bag` : 'Layered to order'}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleAddDrink(drink)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary font-headline text-[12px] uppercase tracking-[0.14em] transition-transform duration-150 hover:scale-[1.03] active:scale-[0.97] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Add to bag</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
