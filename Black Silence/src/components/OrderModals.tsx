import { FormEvent, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Clock,
  MapPin,
  Phone,
  ShoppingBag,
  Store,
  Truck,
  X,
} from 'lucide-react';
import {
  CartItem,
  CLOUD_FOAM_PRICE,
  Drink,
  FulfillmentMode,
  getDrinkById,
  OrderRecord,
} from '../data/drinks';

interface OrderCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  drinks: Drink[];
  cloudFoamAddon: boolean;
  onSubmitOrder: (payload: {
    mode: FulfillmentMode;
    scheduledDay: string;
    scheduledTime: string;
    customerName: string;
    phone: string;
    address: string;
    notes: string;
  }) => OrderRecord;
  onOrderCreated: (orderId: string) => void;
}

const DAY_OPTIONS = ['Today', 'Tomorrow', 'Custom Date'] as const;
const TIME_SLOTS = [
  'ASAP (15–20 min)',
  '11:00',
  '13:00',
  '15:00',
  '17:00',
  '19:00',
  '21:00',
  'Custom Time',
];

export function OrderCheckoutModal({
  isOpen,
  onClose,
  cart,
  drinks,
  cloudFoamAddon,
  onSubmitOrder,
  onOrderCreated,
}: OrderCheckoutModalProps) {
  const [step, setStep] = useState<'fulfillment' | 'details'>('fulfillment');
  const [mode, setMode] = useState<FulfillmentMode>('pickup');
  const [dayChoice, setDayChoice] = useState<string>('Today');
  const [customDate, setCustomDate] = useState('');
  const [timeChoice, setTimeChoice] = useState<string>('ASAP (15–20 min)');
  const [customTime, setCustomTime] = useState('16:30');
  const [streetAddress, setStreetAddress] = useState('');

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setStep('fulfillment');
      setError(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const totalCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = cart.reduce((acc, item) => {
    const drink = getDrinkById(item.drinkId, drinks);
    return acc + drink.price * item.quantity;
  }, 0);
  const total = subtotal + (cloudFoamAddon && totalCount > 0 ? CLOUD_FOAM_PRICE : 0);

  const resolvedDay =
    dayChoice === 'Custom Date' ? customDate.trim() || 'Today' : dayChoice;
  const resolvedTime =
    timeChoice === 'Custom Time' ? customTime.trim() || '16:30' : timeChoice;

  const handleContinueToInfo = () => {
    setError(null);
    if (cart.length === 0) {
      setError('Your bag is empty. Please add at least one drink.');
      return;
    }
    if (dayChoice === 'Custom Date' && !customDate.trim()) {
      setError('Please select your preferred date.');
      return;
    }
    if (mode === 'delivery' && !streetAddress.trim()) {
      setError('Please enter your delivery street and building before continuing.');
      return;
    }
    setStep('details');
  };

  const handleConfirm = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (cart.length === 0) {
      setError('Your bag is empty. Please add at least one drink.');
      return;
    }
    if (!customerName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!phone.trim() || phone.trim().length < 6) {
      setError('Please enter a valid phone number.');
      return;
    }

    const created = onSubmitOrder({
      mode,
      scheduledDay: resolvedDay,
      scheduledTime: resolvedTime,
      customerName: customerName.trim(),
      phone: phone.trim(),
      address:
        mode === 'pickup'
          ? 'Pickup · 42 Rue Jean Jaurès, Gauthier · Casablanca'
          : streetAddress.trim(),
      notes: notes.trim(),
    });

    setCustomerName('');
    setPhone('');
    setStreetAddress('');
    setNotes('');
    onOrderCreated(created.id);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Order checkout"
    >
      <div
        className="fixed inset-0 bg-[#120A07]/65 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-lg rounded-3xl bg-light-surface text-light-on-surface border border-light-outline-variant shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <header className="px-6 py-5 border-b border-light-outline-variant flex items-center justify-between gap-4 bg-light-surface-container-low">
          <div>
            <p className="font-label text-[11px] uppercase tracking-[0.2em] text-light-on-surface-variant">
              {step === 'fulfillment'
                ? 'Step 1 of 2 · Pickup or Delivery & Time'
                : 'Step 2 of 2 · Customer Information'}
            </p>
            <h2 className="font-display text-[28px] leading-[36px] font-normal text-light-on-surface">
              {step === 'fulfillment' ? 'When & Where' : 'Your Information'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout popup"
            className="w-10 h-10 rounded-full border border-light-outline-variant flex items-center justify-center hover:bg-light-surface-container transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </header>

        <div className="p-6 overflow-y-auto flex-1">
          {step === 'fulfillment' ? (
            <div className="flex flex-col gap-5">
              {/* Pickup vs Delivery Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <button
                  type="button"
                  onClick={() => {
                    setMode('pickup');
                    setError(null);
                  }}
                  className={`p-4 rounded-2xl border text-left flex flex-col gap-2.5 transition-all cursor-pointer ${
                    mode === 'pickup'
                      ? 'border-light-primary bg-light-primary text-light-on-primary shadow-md'
                      : 'border-light-outline-variant bg-light-surface-container-low hover:border-light-primary/60'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Store className="w-5 h-5" aria-hidden="true" />
                    <span
                      className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                        mode === 'pickup'
                          ? 'border-light-on-primary bg-light-on-primary text-light-primary'
                          : 'border-light-outline'
                      }`}
                    >
                      {mode === 'pickup' && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                    </span>
                  </div>
                  <div>
                    <p className="font-headline text-[15px] uppercase tracking-[0.1em]">
                      Pickup at Bar
                    </p>
                    <p
                      className={`font-body text-[12px] mt-0.5 ${
                        mode === 'pickup'
                          ? 'text-light-on-primary/80'
                          : 'text-light-on-surface-variant'
                      }`}
                    >
                      Gauthier · Casablanca &amp; Gueliz · Marrakech
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMode('delivery');
                    setError(null);
                  }}
                  className={`p-4 rounded-2xl border text-left flex flex-col gap-2.5 transition-all cursor-pointer ${
                    mode === 'delivery'
                      ? 'border-light-primary bg-light-primary text-light-on-primary shadow-md'
                      : 'border-light-outline-variant bg-light-surface-container-low hover:border-light-primary/60'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Truck className="w-5 h-5" aria-hidden="true" />
                    <span
                      className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                        mode === 'delivery'
                          ? 'border-light-on-primary bg-light-on-primary text-light-primary'
                          : 'border-light-outline'
                      }`}
                    >
                      {mode === 'delivery' && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                    </span>
                  </div>
                  <div>
                    <p className="font-headline text-[15px] uppercase tracking-[0.1em]">
                      Delivery
                    </p>
                    <p
                      className={`font-body text-[12px] mt-0.5 ${
                        mode === 'delivery'
                          ? 'text-light-on-primary/80'
                          : 'text-light-on-surface-variant'
                      }`}
                    >
                      Chilled courier delivery to your street
                    </p>
                  </div>
                </button>
              </div>

              {/* Day Selection */}
              <div className="flex flex-col gap-2">
                <span className="font-label text-[11px] uppercase tracking-[0.16em] text-light-on-surface flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-light-primary" aria-hidden="true" />
                  Select Day
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {DAY_OPTIONS.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDayChoice(d)}
                      className={`py-2 px-3 rounded-xl border font-headline text-[12px] uppercase tracking-[0.08em] transition-colors cursor-pointer ${
                        dayChoice === d
                          ? 'bg-light-primary text-light-on-primary border-light-primary'
                          : 'bg-light-surface-container-low border-light-outline-variant hover:border-light-primary/60'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
                {dayChoice === 'Custom Date' && (
                  <input
                    type="date"
                    value={customDate}
                    onChange={(e) => setCustomDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="mt-1 w-full rounded-xl bg-light-surface border border-light-outline-variant px-4 py-2 font-body text-[14px] focus:outline-none focus:border-light-primary"
                  />
                )}
              </div>

              {/* Time Selection */}
              <div className="flex flex-col gap-2">
                <span className="font-label text-[11px] uppercase tracking-[0.16em] text-light-on-surface flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-light-primary" aria-hidden="true" />
                  Select Time
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {TIME_SLOTS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setTimeChoice(slot)}
                      className={`py-2 px-2.5 rounded-xl border font-label text-[11px] transition-colors cursor-pointer ${
                        timeChoice === slot
                          ? 'bg-light-primary text-light-on-primary border-light-primary'
                          : 'bg-light-surface-container-low border-light-outline-variant hover:border-light-primary/60'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
                {timeChoice === 'Custom Time' && (
                  <input
                    type="time"
                    value={customTime}
                    onChange={(e) => setCustomTime(e.target.value)}
                    className="mt-1 w-full rounded-xl bg-light-surface border border-light-outline-variant px-4 py-2 font-body text-[14px] focus:outline-none focus:border-light-primary"
                  />
                )}
              </div>

              {/* Street Field Appears Immediately When Delivery Is Chosen */}
              {mode === 'delivery' && (
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-[11px] uppercase tracking-[0.16em] text-light-on-surface">
                    Street &amp; Delivery Address *
                  </span>
                  <div className="relative flex items-center">
                    <MapPin
                      className="w-4 h-4 text-light-outline absolute left-4 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={streetAddress}
                      onChange={(e) => setStreetAddress(e.target.value)}
                      placeholder="Street name, building, floor, neighborhood"
                      required
                      className="w-full rounded-xl bg-light-surface border border-light-outline-variant pl-11 pr-4 py-2.5 font-body text-[14px] focus:outline-none focus:border-light-primary"
                    />
                  </div>
                </label>
              )}

              {/* Bag Summary Strip */}
              <div className="rounded-2xl bg-light-surface-container-low border border-light-outline-variant p-3.5 flex items-center justify-between">
                <span className="font-label text-[12px] uppercase tracking-[0.14em] text-light-on-surface-variant flex items-center gap-1.5">
                  <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                  {totalCount} {totalCount === 1 ? 'cup' : 'cups'}
                </span>
                <span className="font-headline text-[18px] tabular-nums">{total}dh</span>
              </div>

              {error && (
                <p role="alert" className="font-body text-[14px] text-error">
                  {error}
                </p>
              )}

              <button
                type="button"
                disabled={cart.length === 0}
                onClick={handleContinueToInfo}
                className="w-full py-3.5 px-6 rounded-full bg-light-primary text-light-on-primary font-headline text-[13px] uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2 hover:opacity-95 disabled:opacity-45 transition-opacity cursor-pointer"
              >
                <span>Next · Customer Info</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <form onSubmit={handleConfirm} className="flex flex-col gap-4" noValidate>
              {/* Selected Fulfillment & Schedule Summary */}
              <div className="rounded-2xl bg-light-surface-container-low border border-light-outline-variant p-4 flex items-start justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <span className="font-label text-[12px] uppercase tracking-[0.14em] flex items-center gap-2 text-light-primary">
                    {mode === 'pickup' ? (
                      <Store className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Truck className="w-4 h-4" aria-hidden="true" />
                    )}
                    {mode === 'pickup' ? 'Pickup at Bar' : 'Courier Delivery'} · {resolvedDay} at{' '}
                    {resolvedTime}
                  </span>
                  {mode === 'delivery' && (
                    <span className="font-body text-[13px] text-light-on-surface-variant">
                      Street: {streetAddress}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setStep('fulfillment')}
                  className="font-label text-[12px] underline text-light-primary cursor-pointer shrink-0"
                >
                  Edit
                </button>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-[12px] uppercase tracking-[0.14em] text-light-on-surface">
                  Full Name *
                </span>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Nadia Benali"
                  required
                  className="w-full rounded-xl bg-light-surface border border-light-outline-variant px-4 py-2.5 font-body text-[15px] focus:outline-none focus:border-light-primary"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-[12px] uppercase tracking-[0.14em] text-light-on-surface">
                  Phone Number *
                </span>
                <div className="relative flex items-center">
                  <Phone
                    className="w-4 h-4 text-light-outline absolute left-4 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+212 6XX XXX XXX"
                    required
                    className="w-full rounded-xl bg-light-surface border border-light-outline-variant pl-11 pr-4 py-2.5 font-body text-[15px] focus:outline-none focus:border-light-primary"
                  />
                </div>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-[12px] uppercase tracking-[0.14em] text-light-on-surface-variant">
                  Barista Notes (Optional)
                </span>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Less ice, oat milk, extra drizzle..."
                  className="w-full rounded-xl bg-light-surface border border-light-outline-variant px-4 py-2.5 font-body text-[15px] focus:outline-none focus:border-light-primary"
                />
              </label>

              {error && (
                <p role="alert" className="font-body text-[14px] text-error">
                  {error}
                </p>
              )}

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep('fulfillment')}
                  className="px-4 py-3.5 rounded-full border border-light-outline-variant font-headline text-[12px] uppercase tracking-[0.14em] inline-flex items-center gap-1.5 hover:bg-light-surface-container cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Back</span>
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3.5 px-6 rounded-full bg-light-primary text-light-on-primary font-headline text-[13px] uppercase tracking-[0.16em] hover:opacity-95 transition-opacity tabular-nums cursor-pointer"
                >
                  Confirm Order · {total}dh
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
