import { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Coffee,
  Copy,
  Lock,
  MapPin,
  PackageCheck,
  Phone,
  Store,
  Truck,
  User,
} from 'lucide-react';
import { CLOUD_FOAM_PRICE, OrderRecord, OrderStatus } from '../data/drinks';
import { DrinkImage } from './DrinkImage';
import { Navbar } from './Navbar';

interface TrackOrderViewProps {
  order: OrderRecord | null;
  cartCount: number;
  onNavigateHome: () => void;
  onNavigateProducts: (categorySlug?: string) => void;
  onNavigateDashboard: () => void;
  onOpenBag: () => void;
}

const STATUS_STEPS: Array<{ key: OrderStatus; label: string; desc: string }> = [
  { key: 'received', label: 'Received', desc: 'Your ticket has been logged at the bar' },
  { key: 'preparing', label: 'Layering', desc: 'Barista crafting your iced & hot pours' },
  { key: 'ready', label: 'Ready', desc: 'Ready at the pickup counter or with courier' },
  { key: 'completed', label: 'Completed', desc: 'Handed over — enjoy your Black Silence' },
];

export function TrackOrderView({
  order,
  cartCount,
  onNavigateHome,
  onNavigateProducts,
  onNavigateDashboard,
  onOpenBag,
}: TrackOrderViewProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyId = (id: string) => {
    navigator.clipboard?.writeText(id).catch(() => undefined);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const activeStepIndex = order
    ? STATUS_STEPS.findIndex((s) => s.key === order.status)
    : -1;

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface pt-[74px]">
      <Navbar
        variant="light"
        activeRoute="track"
        cartCount={cartCount}
        onNavigateHome={onNavigateHome}
        onNavigateProducts={onNavigateProducts}
        onNavigateTrack={() => undefined}
        onNavigateDashboard={onNavigateDashboard}
        onOpenBag={onOpenBag}
      />

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-10 md:py-14 flex flex-col gap-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-light-outline-variant pb-6">
          <div>
            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex items-center gap-1.5 font-label text-[12px] uppercase tracking-[0.16em] text-light-on-surface-variant hover:text-light-primary mb-2 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back to home</span>
            </button>
            <h1 className="font-display text-[38px] leading-[48px] md:text-[54px] md:leading-[66px] font-normal text-light-on-surface">
              Track Your Order
            </h1>
            <p className="font-body text-[15px] text-light-on-surface-variant mt-1">
              Live status updates from the Black Silence Co. bar.
            </p>
          </div>

          {order && (
            <div className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-[#2B160E] text-[#FAF7F2] shadow-sm">
              <Lock className="w-3.5 h-3.5 text-[#EFE3A4]" aria-hidden="true" />
              <span className="font-headline text-[14px] uppercase tracking-[0.14em] tabular-nums">
                Order #{order.id}
              </span>
              <button
                type="button"
                onClick={() => handleCopyId(order.id)}
                className="ml-1 px-2.5 py-0.5 rounded-full bg-[#FAF7F2]/15 hover:bg-[#FAF7F2]/25 font-label text-[11px] inline-flex items-center gap-1 cursor-pointer"
              >
                {copied ? (
                  <>
                    <CheckCircle2 className="w-3 h-3 text-[#EFE3A4]" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {!order ? (
          <section className="rounded-3xl bg-light-surface-container-low border border-light-outline-variant p-12 text-center flex flex-col items-center gap-4 max-w-xl mx-auto my-8">
            <div className="w-14 h-14 rounded-full bg-light-surface-container flex items-center justify-center">
              <Coffee className="w-6 h-6 text-light-primary" aria-hidden="true" />
            </div>
            <h2 className="font-display text-[32px] leading-[40px] font-normal">
              No Active Order Yet
            </h2>
            <p className="font-body text-[15px] text-light-on-surface-variant">
              Pick your signature drinks from our menu categories and confirm your order to track
              its preparation live here.
            </p>
            <button
              type="button"
              onClick={() => onNavigateProducts()}
              className="mt-2 px-7 py-3 rounded-full bg-light-primary text-light-on-primary font-headline text-[12px] uppercase tracking-[0.16em] inline-flex items-center gap-2 cursor-pointer"
            >
              <Coffee className="w-4 h-4" aria-hidden="true" />
              <span>Browse Menu</span>
            </button>
          </section>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* CENTER-LEFT: Order Status & Drinks Receipt */}
            <section
              aria-label="Live order status"
              className="lg:col-span-7 flex flex-col gap-6"
            >
              {/* Status Card */}
              <div className="rounded-3xl bg-light-surface-container-low border border-light-outline-variant p-6 sm:p-8 flex flex-col gap-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-success animate-pulse" />
                    <span className="font-label text-[12px] uppercase tracking-[0.18em] text-light-on-surface-variant">
                      Current Status
                    </span>
                  </div>
                  <span className="px-4 py-1.5 rounded-full bg-light-primary text-light-on-primary font-headline text-[12px] uppercase tracking-[0.14em]">
                    {order.status === 'cancelled'
                      ? 'Cancelled'
                      : STATUS_STEPS[Math.max(0, activeStepIndex)]?.label}
                  </span>
                </div>

                {order.status === 'cancelled' ? (
                  <div className="rounded-2xl border border-error/40 bg-error/10 p-5 text-error font-body text-[15px]">
                    This order was cancelled. Please reach out to Black Silence Co. if you need any
                    assistance.
                  </div>
                ) : (
                  <>
                    {/* 4-Step Progress Track */}
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-2">
                      {STATUS_STEPS.map((step, idx) => {
                        const completed = idx <= activeStepIndex;
                        const isCurrent = idx === activeStepIndex;
                        return (
                          <div
                            key={step.key}
                            className={`rounded-2xl p-4 border transition-all ${
                              isCurrent
                                ? 'bg-[#2B160E] text-[#FAF7F2] border-[#2B160E] shadow-md'
                                : completed
                                ? 'bg-light-surface border-light-primary/40 text-light-on-surface'
                                : 'bg-light-surface/50 border-light-outline-variant/60 text-light-on-surface-variant/60'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-label text-[11px] uppercase tracking-[0.16em]">
                                0{idx + 1}
                              </span>
                              {completed && (
                                <CheckCircle2
                                  className={`w-4 h-4 ${
                                    isCurrent ? 'text-[#EFE3A4]' : 'text-success'
                                  }`}
                                  aria-hidden="true"
                                />
                              )}
                            </div>
                            <p className="font-headline text-[14px] uppercase tracking-[0.08em]">
                              {step.label}
                            </p>
                          </div>
                        );
                      })}
                    </div>

                    <div className="rounded-2xl bg-light-surface border border-light-outline-variant p-4 flex items-center gap-3">
                      <Clock className="w-5 h-5 text-light-primary shrink-0" aria-hidden="true" />
                      <p className="font-body text-[15px] text-light-on-surface">
                        {STATUS_STEPS[Math.max(0, activeStepIndex)]?.desc}
                      </p>
                    </div>
                  </>
                )}
              </div>

              {/* Order Items Breakdown */}
              <div className="rounded-3xl bg-light-surface-container-low border border-light-outline-variant p-6 sm:p-8 flex flex-col gap-5">
                <div className="flex items-center justify-between border-b border-light-outline-variant pb-4">
                  <span className="font-headline text-[18px] uppercase tracking-[0.1em] flex items-center gap-2">
                    <PackageCheck className="w-5 h-5 text-light-primary" aria-hidden="true" />
                    <span>Ordered Drinks</span>
                  </span>
                  <span className="font-label text-[12px] text-light-on-surface-variant tabular-nums">
                    {order.items.reduce((s, i) => s + i.quantity, 0)} items
                  </span>
                </div>

                <div className="flex flex-col gap-3.5">
                  {order.items.map((item) => (
                    <div
                      key={item.drinkId}
                      className="flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-12 h-14 rounded-xl bg-light-surface border border-light-outline-variant flex items-center justify-center shrink-0">
                          <DrinkImage
                            src={item.image}
                            alt={item.name}
                            className="h-11 w-auto object-contain"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-headline text-[15px] uppercase tracking-[0.06em] truncate">
                            {item.name}
                          </p>
                          <p className="font-label text-[12px] text-light-on-surface-variant tabular-nums">
                            {item.quantity} × {item.price}dh
                          </p>
                        </div>
                      </div>
                      <span className="font-headline text-[16px] tabular-nums shrink-0">
                        {item.price * item.quantity}dh
                      </span>
                    </div>
                  ))}

                  {order.cloudFoam && (
                    <div className="flex items-center justify-between font-body text-[14px] pt-2 border-t border-light-outline-variant/60">
                      <span>Extra Cloud Foam add-on</span>
                      <span className="font-label tabular-nums">+{CLOUD_FOAM_PRICE}dh</span>
                    </div>
                  )}
                </div>

                <div className="flex items-baseline justify-between pt-4 border-t border-light-outline-variant">
                  <span className="font-headline text-[17px] uppercase tracking-[0.1em]">
                    Order Total
                  </span>
                  <span className="font-headline text-[26px] text-light-primary tabular-nums">
                    {order.total}dh
                  </span>
                </div>
              </div>
            </section>

            {/* RIGHT SIDE: Locked Customer & Fulfillment Information */}
            <aside
              aria-label="Customer and schedule details"
              className="lg:col-span-5 rounded-3xl bg-light-surface-container-low border border-light-outline-variant p-6 sm:p-8 flex flex-col gap-6 lg:sticky lg:top-24"
            >
              <div className="border-b border-light-outline-variant pb-4 flex items-center justify-between">
                <h2 className="font-headline text-[20px] uppercase tracking-[0.1em]">
                  Customer Information
                </h2>
                <span className="font-label text-[11px] uppercase tracking-[0.14em] text-light-on-surface-variant inline-flex items-center gap-1">
                  <Lock className="w-3 h-3" aria-hidden="true" />
                  <span>Locked</span>
                </span>
              </div>

              <div className="flex flex-col gap-5">
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-full bg-light-surface border border-light-outline-variant flex items-center justify-center shrink-0">
                    <User className="w-4 h-4 text-light-primary" aria-hidden="true" />
                  </div>
                  <div>
                    <span className="font-label text-[11px] uppercase tracking-[0.16em] text-light-on-surface-variant">
                      Customer Name
                    </span>
                    <p className="font-headline text-[16px] text-light-on-surface mt-0.5">
                      {order.customerName}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-full bg-light-surface border border-light-outline-variant flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4 text-light-primary" aria-hidden="true" />
                  </div>
                  <div>
                    <span className="font-label text-[11px] uppercase tracking-[0.16em] text-light-on-surface-variant">
                      Phone Number
                    </span>
                    <p className="font-headline text-[16px] text-light-on-surface tabular-nums mt-0.5">
                      {order.phone}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-full bg-light-surface border border-light-outline-variant flex items-center justify-center shrink-0">
                    {order.mode === 'pickup' ? (
                      <Store className="w-4 h-4 text-light-primary" aria-hidden="true" />
                    ) : (
                      <Truck className="w-4 h-4 text-light-primary" aria-hidden="true" />
                    )}
                  </div>
                  <div>
                    <span className="font-label text-[11px] uppercase tracking-[0.16em] text-light-on-surface-variant">
                      Fulfillment Method
                    </span>
                    <p className="font-headline text-[16px] text-light-on-surface mt-0.5">
                      {order.mode === 'pickup' ? 'Pickup at Bar' : 'Courier Delivery'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-full bg-light-surface border border-light-outline-variant flex items-center justify-center shrink-0">
                    <Calendar className="w-4 h-4 text-light-primary" aria-hidden="true" />
                  </div>
                  <div>
                    <span className="font-label text-[11px] uppercase tracking-[0.16em] text-light-on-surface-variant">
                      Scheduled Day &amp; Time
                    </span>
                    <p className="font-headline text-[16px] text-light-on-surface mt-0.5">
                      {order.scheduledDay} · {order.scheduledTime}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-full bg-light-surface border border-light-outline-variant flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4 text-light-primary" aria-hidden="true" />
                  </div>
                  <div>
                    <span className="font-label text-[11px] uppercase tracking-[0.16em] text-light-on-surface-variant">
                      {order.mode === 'pickup' ? 'Pickup Location' : 'Delivery Street'}
                    </span>
                    <p className="font-body text-[15px] text-light-on-surface mt-0.5">
                      {order.address}
                    </p>
                  </div>
                </div>

                {order.notes && (
                  <div className="rounded-2xl bg-light-surface border border-light-outline-variant p-4">
                    <span className="font-label text-[11px] uppercase tracking-[0.16em] text-light-on-surface-variant">
                      Barista Notes
                    </span>
                    <p className="font-body text-[14px] text-light-on-surface mt-1">
                      "{order.notes}"
                    </p>
                  </div>
                )}
              </div>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
