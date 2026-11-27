import { CheckCircle2, MapPin, ShieldCheck, Smartphone, Truck, X } from 'lucide-react';
import { useState } from 'react';
import { STORE_INFO } from '../data/seedCatalog.ts';
import { storeApi } from '../services/api.ts';
import type {
  CartItem,
  CustomerUser,
  DeliveryZone,
  Order,
  PaymentMethod,
  Product,
} from '../types/store.ts';

interface CheckoutModalProps {
  items: CartItem[];
  appliedPromo: { code: string; discountPercent: number } | null;
  customer: CustomerUser | null;
  onClose: () => void;
  onOrderSuccess: (order: Order, updatedProducts: Product[]) => void;
  onTrackOrder: (orderCode: string, phone: string) => void;
}

export function CheckoutModal({
  items,
  appliedPromo,
  customer,
  onClose,
  onOrderSuccess,
  onTrackOrder,
}: CheckoutModalProps) {
  const [customerName, setCustomerName] = useState(customer?.name || '');
  const [phone, setPhone] = useState(customer?.phone || '');
  const [email, setEmail] = useState(customer?.email || '');
  const [city, setCity] = useState(customer?.city || 'Dhaka');
  const [address, setAddress] = useState(customer?.address || '');
  const [deliveryZone, setDeliveryZone] = useState<DeliveryZone>('Dhaka City');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('COD');
  const [walletSenderNumber, setWalletSenderNumber] = useState('');
  const [walletTrxId, setWalletTrxId] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const discountAmount = appliedPromo
    ? Math.round((subtotal * appliedPromo.discountPercent) / 100)
    : 0;
  const deliveryFee =
    deliveryZone === 'Rayerbag Store Pickup'
      ? 0
      : deliveryZone === 'Dhaka City'
      ? subtotal >= 3500
        ? 0
        : 80
      : 140;
  const grandTotal = Math.max(0, subtotal - discountAmount + deliveryFee);

  const walletMerchantNumber =
    paymentMethod === 'bKash'
      ? STORE_INFO.bkashMerchant
      : paymentMethod === 'Nagad'
      ? STORE_INFO.nagadMerchant
      : STORE_INFO.rocketMerchant;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await storeApi.placeOrder({
        customerName: customerName.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        address:
          deliveryZone === 'Rayerbag Store Pickup' && !address.trim()
            ? 'Rayerbag Store Pickup — House 14, Road 3, Dhaka'
            : address.trim(),
        city: city.trim() || 'Dhaka',
        deliveryZone,
        paymentMethod,
        walletSenderNumber: paymentMethod === 'COD' ? undefined : walletSenderNumber.trim(),
        walletTrxId: paymentMethod === 'COD' ? undefined : walletTrxId.trim(),
        promoCode: appliedPromo?.code,
        notes: notes.trim() || undefined,
        items,
      });
      setConfirmedOrder(res.order);
      onOrderSuccess(res.order, res.products);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to place order.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#261C17]/60 backdrop-blur-xs overflow-y-auto p-3 sm:p-6 flex items-start justify-center">
      <div className="bg-[#FAF7F2] border border-[#DDD3C6] w-full max-w-[960px] my-4 shadow-2xl">
        <div className="px-6 py-4 border-b border-[#E3D9CD] flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold text-[#261C17]">
            {confirmedOrder ? 'Order Confirmed' : 'Bangladesh Checkout'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout"
            className="p-1.5 text-[#261C17] hover:bg-[#F2ECE4] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {confirmedOrder ? (
          <div className="p-8 space-y-6">
            <div className="flex items-start gap-4 bg-[#F2ECE4] border border-[#DDD3C6] p-5">
              <CheckCircle2 className="w-7 h-7 text-[#B99156] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-display text-2xl font-semibold text-[#261C17]">
                  Thank you, {confirmedOrder.customerName}
                </p>
                <p className="text-sm text-[#5B4D45]">
                  Order <strong className="text-[#261C17] tabular-nums">{confirmedOrder.orderCode}</strong> has been received at our Rayerbag atelier.
                </p>
                <p className="text-xs text-[#6D5D54]">
                  Payment: {confirmedOrder.paymentMethod} ({confirmedOrder.paymentStatus}) · Delivery: {confirmedOrder.deliveryZone}
                </p>
              </div>
            </div>

            <div className="border border-[#E3D9CD] p-5 space-y-3 text-sm">
              {confirmedOrder.items.map((item) => (
                <div
                  key={`${item.productId}-${item.size}`}
                  className="flex justify-between tabular-nums"
                >
                  <span className="text-[#261C17]">
                    {item.name} ({item.size}) × {item.quantity}
                  </span>
                  <span className="font-medium">
                    ৳{(item.price * item.quantity).toLocaleString()}
                  </span>
                </div>
              ))}
              <div className="border-t border-[#E3D9CD] pt-3 flex justify-between font-semibold text-[#261C17] tabular-nums">
                <span>Total Payable</span>
                <span>৳{confirmedOrder.total.toLocaleString()}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  onTrackOrder(confirmedOrder.orderCode, confirmedOrder.phone);
                  onClose();
                }}
                className="px-6 py-3 bg-[#261C17] text-[#FAF7F2] text-sm font-medium hover:bg-[#3B2C24] cursor-pointer"
              >
                Track This Order
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-3 border border-[#DDD3C6] text-sm font-medium text-[#261C17] hover:bg-[#F2ECE4] cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Form */}
            <div className="lg:col-span-7 p-6 sm:p-8 space-y-6 border-b lg:border-b-0 lg:border-r border-[#E3D9CD]">
              <div className="space-y-4">
                <h3 className="font-display text-xl font-semibold text-[#261C17]">
                  1. Customer &amp; Delivery Details
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Full Name *"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="px-3.5 py-2.5 bg-[#F2ECE4] border border-[#DDD3C6] text-sm text-[#261C17] focus:outline-none focus:border-[#261C17]"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="BD Phone (01XXXXXXXXX) *"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="px-3.5 py-2.5 bg-[#F2ECE4] border border-[#DDD3C6] text-sm text-[#261C17] focus:outline-none focus:border-[#261C17]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="email"
                    placeholder="Email (optional)"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="px-3.5 py-2.5 bg-[#F2ECE4] border border-[#DDD3C6] text-sm text-[#261C17] focus:outline-none focus:border-[#261C17]"
                  />
                  <input
                    type="text"
                    required
                    placeholder="City / District *"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="px-3.5 py-2.5 bg-[#F2ECE4] border border-[#DDD3C6] text-sm text-[#261C17] focus:outline-none focus:border-[#261C17]"
                  />
                </div>

                <textarea
                  required={deliveryZone !== 'Rayerbag Store Pickup'}
                  rows={2}
                  placeholder="Full Street Address, House, Road, Area (e.g. Rayerbag, Dhanmondi, Uttara) *"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F2ECE4] border border-[#DDD3C6] text-sm text-[#261C17] focus:outline-none focus:border-[#261C17]"
                />
              </div>

              {/* Delivery Zone */}
              <div className="space-y-3">
                <h3 className="font-display text-xl font-semibold text-[#261C17]">
                  2. Delivery Method
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                  {(
                    [
                      {
                        zone: 'Dhaka City' as DeliveryZone,
                        sub: subtotal >= 3500 ? 'Free (24–48h)' : '৳80 (24–48h)',
                      },
                      {
                        zone: 'Outside Dhaka' as DeliveryZone,
                        sub: '৳140 (3–5 Days)',
                      },
                      {
                        zone: 'Rayerbag Store Pickup' as DeliveryZone,
                        sub: 'Free (Ready in 2h)',
                      },
                    ]
                  ).map((opt) => (
                    <button
                      key={opt.zone}
                      type="button"
                      onClick={() => setDeliveryZone(opt.zone)}
                      className={`p-3 border text-left transition-colors cursor-pointer ${
                        deliveryZone === opt.zone
                          ? 'bg-[#261C17] text-[#FAF7F2] border-[#261C17]'
                          : 'bg-[#F2ECE4] text-[#261C17] border-[#DDD3C6] hover:border-[#261C17]'
                      }`}
                    >
                      <p className="font-semibold">{opt.zone}</p>
                      <p className="opacity-80 mt-0.5 tabular-nums">{opt.sub}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Bangladesh Payment Methods */}
              <div className="space-y-3">
                <h3 className="font-display text-xl font-semibold text-[#261C17]">
                  3. Payment Method (Bangladesh)
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                  {(['COD', 'bKash', 'Nagad', 'Rocket'] as PaymentMethod[]).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`py-2.5 px-3 border font-semibold transition-colors cursor-pointer ${
                        paymentMethod === method
                          ? 'bg-[#261C17] text-[#FAF7F2] border-[#261C17]'
                          : 'bg-[#F2ECE4] text-[#261C17] border-[#DDD3C6] hover:border-[#261C17]'
                      }`}
                    >
                      {method === 'COD' ? 'Cash on Delivery' : method}
                    </button>
                  ))}
                </div>

                {paymentMethod === 'COD' ? (
                  <div className="p-3.5 bg-[#F2ECE4] border border-[#DDD3C6] flex items-start gap-2.5 text-xs text-[#5B4D45]">
                    <Truck className="w-4 h-4 text-[#B99156] shrink-0 mt-0.5" />
                    <span>
                      Pay <strong className="text-[#261C17] tabular-nums">৳{grandTotal.toLocaleString()}</strong> in cash upon parcel inspection at your doorstep or Rayerbag counter.
                    </span>
                  </div>
                ) : (
                  <div className="p-4 bg-[#F2ECE4] border border-[#DDD3C6] space-y-3 text-xs">
                    <div className="flex items-start gap-2 text-[#261C17]">
                      <Smartphone className="w-4 h-4 text-[#B99156] shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold">
                          Send ৳{grandTotal.toLocaleString()} via {paymentMethod} (Send Money / Payment)
                        </p>
                        <p className="text-[#5B4D45] mt-0.5 tabular-nums">
                          Nooréa Dhaka {paymentMethod} Number: <strong className="text-[#261C17]">{walletMerchantNumber}</strong>
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="tel"
                        required
                        placeholder={`Your ${paymentMethod} Number *`}
                        value={walletSenderNumber}
                        onChange={(e) => setWalletSenderNumber(e.target.value)}
                        className="px-3 py-2 bg-[#FAF7F2] border border-[#DDD3C6] text-xs text-[#261C17] focus:outline-none focus:border-[#261C17]"
                      />
                      <input
                        type="text"
                        required
                        placeholder={`${paymentMethod} TrxID (e.g. 9A42K81) *`}
                        value={walletTrxId}
                        onChange={(e) => setWalletTrxId(e.target.value)}
                        className="px-3 py-2 bg-[#FAF7F2] border border-[#DDD3C6] text-xs text-[#261C17] focus:outline-none focus:border-[#261C17]"
                      />
                    </div>
                  </div>
                )}

                <input
                  type="text"
                  placeholder="Optional tailoring or delivery note"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3.5 py-2 bg-[#F2ECE4] border border-[#DDD3C6] text-xs text-[#261C17] focus:outline-none focus:border-[#261C17]"
                />
              </div>

              {error && <p className="text-xs text-red-700 font-medium">{error}</p>}
            </div>

            {/* Right Summary */}
            <div className="lg:col-span-5 bg-[#F2ECE4] p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <h3 className="font-display text-xl font-semibold text-[#261C17]">
                  Order Summary
                </h3>

                <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                  {items.map((item) => (
                    <div
                      key={`${item.productId}-${item.size}-${item.color}`}
                      className="flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={item.image}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          className="w-11 h-12 object-cover bg-[#E6DDD2] shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-medium text-[#261C17] truncate">{item.name}</p>
                          <p className="text-[#6D5D54]">
                            {item.size} · Qty {item.quantity}
                          </p>
                        </div>
                      </div>
                      <span className="font-semibold text-[#261C17] tabular-nums shrink-0">
                        ৳{(item.price * item.quantity).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-[#DDD3C6] pt-4 space-y-2 text-sm tabular-nums">
                  <div className="flex justify-between text-[#5B4D45]">
                    <span>Subtotal</span>
                    <span>৳{subtotal.toLocaleString()}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-[#9A743E]">
                      <span>Promo ({appliedPromo?.code})</span>
                      <span>-৳{discountAmount.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#5B4D45]">
                    <span>Delivery ({deliveryZone})</span>
                    <span>{deliveryFee === 0 ? 'Free' : `৳${deliveryFee}`}</span>
                  </div>
                  <div className="flex justify-between text-base font-semibold text-[#261C17] pt-2 border-t border-[#DDD3C6]">
                    <span>Total Payable</span>
                    <span>৳{grandTotal.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 px-6 bg-[#261C17] text-[#FAF7F2] text-sm font-medium hover:bg-[#3B2C24] disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {submitting
                    ? 'Confirming Order...'
                    : `Place Order · ৳${grandTotal.toLocaleString()}`}
                </button>
                <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#6D5D54]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#B99156]" />
                  <span>7-day exchange guarantee from Rayerbag, Dhaka</span>
                </p>
                {deliveryZone === 'Rayerbag Store Pickup' && (
                  <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#261C17]">
                    <MapPin className="w-3.5 h-3.5 text-[#B99156]" />
                    <span>Pickup at House 14, Road 3, Rayerbag, Dhaka</span>
                  </p>
                )}
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
