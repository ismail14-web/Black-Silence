import { useEffect, useState } from 'react';
import { BagDrawer } from './components/BagDrawer';
import { DashboardView } from './components/DashboardView';
import { HomeView } from './components/HomeView';
import { LoadingScreen } from './components/LoadingScreen';
import { OrderCheckoutModal } from './components/OrderModals';
import { ProductsView } from './components/ProductsView';
import { TrackOrderView } from './components/TrackOrderView';
import {
  CartItem,
  Category,
  CLOUD_FOAM_PRICE,
  Drink,
  FulfillmentMode,
  getDrinkById,
  INITIAL_CART,
  INITIAL_CATEGORIES,
  INITIAL_DRINKS,
  INITIAL_ORDERS,
  OrderRecord,
  OrderStatus,
  repairDrinkImageUrl,
} from './data/drinks';

type RouteView = 'home' | 'products' | 'track' | 'dashboard';

const STORAGE_KEYS = {
  cart: 'black_silence_cart_v2',
  categories: 'black_silence_categories_v1',
  drinks: 'black_silence_drinks_v1',
  orders: 'black_silence_orders_v1',
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed as T;
  } catch {
    return fallback;
  }
}

function parseRouteFromHash(categories: Category[]): {
  view: RouteView;
  categorySlug: string;
  trackOrderId: string | null;
} {
  const hash = window.location.hash || '#/';
  if (hash.startsWith('#/dashboard')) {
    return {
      view: 'dashboard',
      categorySlug: categories[0]?.slug ?? 'our-matcha',
      trackOrderId: null,
    };
  }
  if (hash.startsWith('#/track')) {
    const queryPart = hash.split('?')[1] ?? '';
    const params = new URLSearchParams(queryPart);
    return {
      view: 'track',
      categorySlug: categories[0]?.slug ?? 'our-matcha',
      trackOrderId: params.get('id'),
    };
  }
  if (hash.startsWith('#/products') || hash.startsWith('#/order')) {
    const queryPart = hash.split('?')[1] ?? '';
    const params = new URLSearchParams(queryPart);
    const requestedSlug = params.get('category');
    const validCat = categories.find((c) => c.slug === requestedSlug);
    return {
      view: 'products',
      categorySlug: validCat?.slug ?? categories[0]?.slug ?? 'our-matcha',
      trackOrderId: null,
    };
  }
  return {
    view: 'home',
    categorySlug: categories[0]?.slug ?? 'our-matcha',
    trackOrderId: null,
  };
}

function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || `cat-${Date.now()}`
  );
}

export default function App() {
  const [showLoader, setShowLoader] = useState(true);
  const [categories, setCategories] = useState<Category[]>(() =>
    loadJson(STORAGE_KEYS.categories, INITIAL_CATEGORIES).map((c) => ({
      ...c,
      coverImage: repairDrinkImageUrl(c.coverImage, c.id),
    }))
  );
  const [drinks, setDrinks] = useState<Drink[]>(() =>
    loadJson(STORAGE_KEYS.drinks, INITIAL_DRINKS).map((d) => ({
      ...d,
      image: repairDrinkImageUrl(d.image, d.id),
    }))
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    loadJson(STORAGE_KEYS.orders, INITIAL_ORDERS).map((o) => ({
      ...o,
      items: o.items.map((item) => ({
        ...item,
        image: repairDrinkImageUrl(item.image, item.drinkId),
      })),
    }))
  );
  const [cart, setCart] = useState<CartItem[]>(() =>
    loadJson(STORAGE_KEYS.cart, INITIAL_CART)
  );
  const [cloudFoamAddon, setCloudFoamAddon] = useState(false);

  const initialParsed = parseRouteFromHash(categories);
  const [view, setView] = useState<RouteView>(initialParsed.view);
  const [activeCategorySlug, setActiveCategorySlug] = useState<string>(
    initialParsed.categorySlug
  );
  const [trackedOrderId, setTrackedOrderId] = useState<string | null>(
    () => initialParsed.trackOrderId ?? orders[0]?.id ?? null
  );

  const [bagOpen, setBagOpen] = useState(false);
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(
    () => window.location.hash === '#/order'
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch {
      // Ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.categories, JSON.stringify(categories));
    } catch {
      // Ignore storage errors
    }
  }, [categories]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.drinks, JSON.stringify(drinks));
    } catch {
      // Ignore storage errors
    }
  }, [drinks]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {
      // Ignore storage errors
    }
  }, [orders]);

  useEffect(() => {
    const handleHashChange = () => {
      const next = parseRouteFromHash(categories);
      setView(next.view);
      setActiveCategorySlug(next.categorySlug);
      if (next.trackOrderId) {
        setTrackedOrderId(next.trackOrderId);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [categories]);

  const navigateHome = () => {
    setView('home');
    window.location.hash = '#/';
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const navigateProducts = (categorySlug?: string) => {
    const targetSlug =
      categorySlug && categories.some((c) => c.slug === categorySlug)
        ? categorySlug
        : activeCategorySlug || categories[0]?.slug || 'our-matcha';
    setActiveCategorySlug(targetSlug);
    setView('products');
    window.location.hash = `#/products?category=${encodeURIComponent(targetSlug)}`;
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const navigateTrack = (orderId?: string) => {
    const targetId = orderId ?? trackedOrderId ?? orders[0]?.id ?? null;
    if (targetId) {
      setTrackedOrderId(targetId);
      window.location.hash = `#/track?id=${encodeURIComponent(targetId)}`;
    } else {
      window.location.hash = '#/track';
    }
    setView('track');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const navigateDashboard = () => {
    setView('dashboard');
    window.location.hash = '#/dashboard';
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleSelectCategory = (slug: string) => {
    setActiveCategorySlug(slug);
    window.location.hash = `#/products?category=${encodeURIComponent(slug)}`;
  };

  const handleAddToCart = (drinkId: string) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.drinkId === drinkId);
      if (existing) {
        return prev.map((item) =>
          item.drinkId === drinkId ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { drinkId, quantity: 1 }];
    });
  };

  const handleUpdateQty = (drinkId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.drinkId === drinkId ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveFromCart = (drinkId: string) => {
    setCart((prev) => prev.filter((item) => item.drinkId !== drinkId));
  };

  const handleSubmitOrder = (payload: {
    mode: FulfillmentMode;
    scheduledDay: string;
    scheduledTime: string;
    customerName: string;
    phone: string;
    address: string;
    notes: string;
  }): OrderRecord => {
    const orderId = `BS-${Math.floor(1000 + Math.random() * 9000)}`;
    const lineItems = cart.map((item) => {
      const drink = getDrinkById(item.drinkId, drinks);
      return {
        drinkId: drink.id,
        name: drink.name,
        price: drink.price,
        quantity: item.quantity,
        image: drink.image,
      };
    });
    const subtotal = lineItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const total = subtotal + (cloudFoamAddon && lineItems.length > 0 ? CLOUD_FOAM_PRICE : 0);

    const record: OrderRecord = {
      id: orderId,
      mode: payload.mode,
      scheduledDay: payload.scheduledDay,
      scheduledTime: payload.scheduledTime,
      status: 'received',
      customerName: payload.customerName,
      phone: payload.phone,
      address: payload.address,
      notes: payload.notes || undefined,
      items: lineItems,
      cloudFoam: cloudFoamAddon,
      total,
      createdAt: new Date().toISOString(),
    };

    setOrders((prev) => [record, ...prev]);
    setCart([]);
    setCloudFoamAddon(false);
    return record;
  };

  const handleOrderCreated = (orderId: string) => {
    setCheckoutModalOpen(false);
    navigateTrack(orderId);
  };

  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
  };

  const handleDeleteOrder = (orderId: string) => {
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
  };

  const handleSaveProduct = (product: Omit<Drink, 'id'> & { id?: string }) => {
    if (product.id) {
      setDrinks((prev) =>
        prev.map((d) => (d.id === product.id ? { ...product, id: product.id } : d))
      );
    } else {
      const newId = `${slugify(product.name)}-${Date.now().toString().slice(-4)}`;
      setDrinks((prev) => [{ ...product, id: newId }, ...prev]);
    }
  };

  const handleDeleteProduct = (productId: string) => {
    setDrinks((prev) => prev.filter((d) => d.id !== productId));
    setCart((prev) => prev.filter((item) => item.drinkId !== productId));
  };

  const handleSaveCategory = (
    cat: Omit<Category, 'id' | 'slug'> & { id?: string }
  ) => {
    if (cat.id) {
      const nextSlug = slugify(cat.name);
      setCategories((prev) =>
        prev.map((c) =>
          c.id === cat.id ? { ...cat, id: cat.id, slug: c.slug || nextSlug } : c
        )
      );
    } else {
      const baseSlug = slugify(cat.name);
      const uniqueSlug = categories.some((c) => c.slug === baseSlug)
        ? `${baseSlug}-${Date.now().toString().slice(-3)}`
        : baseSlug;
      setCategories((prev) => [
        ...prev,
        {
          ...cat,
          id: uniqueSlug,
          slug: uniqueSlug,
        },
      ]);
    }
  };

  const handleDeleteCategory = (categoryId: string) => {
    if (categories.length <= 1) return;
    const remaining = categories.filter((c) => c.id !== categoryId);
    const fallbackCategoryId = remaining[0].id;
    setCategories(remaining);
    setDrinks((prev) =>
      prev.map((d) =>
        d.categoryId === categoryId ? { ...d, categoryId: fallbackCategoryId } : d
      )
    );
    if (activeCategorySlug === categoryId) {
      setActiveCategorySlug(remaining[0].slug);
    }
  };

  const handleResetAllData = () => {
    setCategories(INITIAL_CATEGORIES);
    setDrinks(INITIAL_DRINKS);
    setOrders(INITIAL_ORDERS);
    setCart(INITIAL_CART);
    setCloudFoamAddon(false);
    setActiveCategorySlug(INITIAL_CATEGORIES[0].slug);
    setTrackedOrderId(INITIAL_ORDERS[0]?.id ?? null);
  };

  const totalCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const activeTrackedOrder =
    orders.find((o) => o.id === trackedOrderId) ?? orders[0] ?? null;

  return (
    <>
      {showLoader && <LoadingScreen onFinish={() => setShowLoader(false)} />}

      {view === 'home' && (
        <HomeView
          categories={categories}
          drinks={drinks}
          cartCount={totalCount}
          onOpenBag={() => setBagOpen(true)}
          onNavigateTrack={() => navigateTrack()}
          onNavigateProducts={navigateProducts}
          onNavigateDashboard={navigateDashboard}
        />
      )}

      {view === 'products' && (
        <ProductsView
          categories={categories}
          drinks={drinks}
          activeCategorySlug={activeCategorySlug}
          onSelectCategory={handleSelectCategory}
          cart={cart}
          cloudFoamAddon={cloudFoamAddon}
          onToggleCloudFoam={setCloudFoamAddon}
          onAddToCart={handleAddToCart}
          onUpdateQty={handleUpdateQty}
          onRemoveFromCart={handleRemoveFromCart}
          onOpenOrderModal={() => setCheckoutModalOpen(true)}
          onOpenBag={() => setBagOpen(true)}
          onNavigateTrack={() => navigateTrack()}
          onNavigateHome={navigateHome}
          onNavigateDashboard={navigateDashboard}
        />
      )}

      {view === 'track' && (
        <TrackOrderView
          order={activeTrackedOrder}
          cartCount={totalCount}
          onNavigateHome={navigateHome}
          onNavigateProducts={navigateProducts}
          onNavigateDashboard={navigateDashboard}
          onOpenBag={() => setBagOpen(true)}
        />
      )}

      {view === 'dashboard' && (
        <DashboardView
          categories={categories}
          drinks={drinks}
          orders={orders}
          cartCount={totalCount}
          onUpdateOrderStatus={handleUpdateOrderStatus}
          onDeleteOrder={handleDeleteOrder}
          onTrackOrderById={(id) => navigateTrack(id)}
          onSaveProduct={handleSaveProduct}
          onDeleteProduct={handleDeleteProduct}
          onSaveCategory={handleSaveCategory}
          onDeleteCategory={handleDeleteCategory}
          onResetAllData={handleResetAllData}
          onNavigateHome={navigateHome}
          onNavigateProducts={navigateProducts}
          onOpenBag={() => setBagOpen(true)}
          onNavigateTrack={() => navigateTrack()}
        />
      )}

      <BagDrawer
        isOpen={bagOpen}
        onClose={() => setBagOpen(false)}
        cart={cart}
        drinks={drinks}
        cloudFoamAddon={cloudFoamAddon}
        onToggleCloudFoam={setCloudFoamAddon}
        onUpdateQty={handleUpdateQty}
        onProceedToCheckout={() => {
          setBagOpen(false);
          setCheckoutModalOpen(true);
        }}
      />

      <OrderCheckoutModal
        isOpen={checkoutModalOpen}
        onClose={() => setCheckoutModalOpen(false)}
        cart={cart}
        drinks={drinks}
        cloudFoamAddon={cloudFoamAddon}
        onSubmitOrder={handleSubmitOrder}
        onOrderCreated={handleOrderCreated}
      />
    </>
  );
}
