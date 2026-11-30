import { Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { CartItem, CLOUD_FOAM_PRICE, Drink, getDrinkById } from '../data/drinks';
import { DrinkImage } from './DrinkImage';

interface BagDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  drinks: Drink[];
  cloudFoamAddon: boolean;
  onToggleCloudFoam: (checked: boolean) => void;
  onUpdateQty: (drinkId: string, delta: number) => void;
  onProceedToCheckout: () => void;
}

export function BagDrawer({
  isOpen,
  onClose,
  cart,
  drinks,
  cloudFoamAddon,
  onToggleCloudFoam,
  onUpdateQty,
  onProceedToCheckout,
}: BagDrawerProps) {
  if (!isOpen) return null;

  const totalCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = cart.reduce((acc, item) => {
    const drink = getDrinkById(item.drinkId, drinks);
    return acc + drink.price * item.quantity;
  }, 0);
  const total = subtotal + (cloudFoamAddon && totalCount > 0 ? CLOUD_FOAM_PRICE : 0);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Your order bag"
    >
      <div
        className="fixed inset-0 bg-light-primary/45 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md bg-light-surface text-light-on-surface h-full flex flex-col border-l border-light-outline-variant shadow-2xl">
        <header className="px-6 py-5 border-b border-light-outline-variant flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ShoppingBag className="w-5 h-5 text-light-primary" aria-hidden="true" />
            <h2 className="font-headline text-[20px] leading-[28px] font-normal uppercase tracking-[0.12em]">
              Your Bag
            </h2>
            <span className="font-label text-[12px] text-light-on-surface-variant tabular-nums">
              {totalCount} {totalCount === 1 ? 'item' : 'items'}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="w-10 h-10 rounded-full border border-light-outline-variant flex items-center justify-center hover:bg-light-surface-container transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-6 py-6 flex flex-col gap-5">
          {cart.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-12 gap-3">
              <p className="font-headline text-[20px] lowercase text-light-on-surface">
                your bag is empty
              </p>
              <p className="font-body text-[15px] text-light-on-surface-variant max-w-xs">
                Pick any of our seven iced signatures to start an order for pickup or delivery.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onProceedToCheckout();
                }}
                className="mt-2 px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary font-headline text-[13px] uppercase tracking-wider whitespace-nowrap shrink-0"
              >
                Browse order menu
              </button>
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-4">
                {cart.map((item) => {
                  const drink = getDrinkById(item.drinkId, drinks);
                  return (
                    <div
                      key={item.drinkId}
                      className="flex items-center justify-between gap-4 pb-4 border-b border-light-outline-variant/60 last:border-b-0"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-14 h-16 rounded-xl ${drink.checkoutHaloClass} flex items-center justify-center shrink-0`}
                        >
                          <DrinkImage
                            src={drink.image}
                            alt={drink.name}
                            className="h-12 w-auto object-contain"
                          />
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="font-headline text-[16px] leading-[22px] font-normal uppercase tracking-[0.06em] truncate">
                            {drink.shortName}
                          </span>
                          <span className="font-label text-[12px] text-light-on-surface-variant tabular-nums">
                            {drink.size} · {drink.price}dh
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.drinkId, -1)}
                          aria-label={`Decrease quantity of ${drink.name}`}
                          className="w-9 h-9 rounded-full border border-light-outline-variant flex items-center justify-center hover:bg-light-surface-container transition-colors"
                        >
                          <Minus className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <span className="font-label text-[13px] tabular-nums w-5 text-center">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.drinkId, 1)}
                          aria-label={`Increase quantity of ${drink.name}`}
                          className="w-9 h-9 rounded-full border border-light-outline-variant flex items-center justify-center hover:bg-light-surface-container transition-colors"
                        >
                          <Plus className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <label className="flex items-center justify-between gap-4 pt-4 border-t border-light-outline-variant cursor-pointer">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={cloudFoamAddon}
                    onChange={(e) => onToggleCloudFoam(e.target.checked)}
                    className="w-4 h-4 rounded border-light-outline text-light-primary focus:ring-light-primary"
                  />
                  <span className="font-body text-[15px]">Extra Cloud Foam add-on</span>
                </div>
                <span className="font-label text-[12px] text-light-on-surface-variant tabular-nums">
                  +{CLOUD_FOAM_PRICE}dh
                </span>
              </label>
            </>
          )}
        </div>

        {cart.length > 0 && (
          <footer className="px-6 py-5 border-t border-light-outline-variant bg-light-surface-container-low flex flex-col gap-4">
            <div className="flex items-baseline justify-between">
              <span className="font-headline text-[18px] font-normal uppercase tracking-[0.12em]">Total</span>
              <span className="font-headline text-[24px] font-normal tabular-nums">
                {total}dh
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onProceedToCheckout();
              }}
              className="w-full py-3.5 px-6 rounded-full bg-light-primary text-light-on-primary font-headline text-[13px] uppercase tracking-wider hover:opacity-95 transition-opacity whitespace-nowrap shrink-0"
            >
              Go to checkout · {total}dh
            </button>
          </footer>
        )}
      </div>
    </div>
  );
}
