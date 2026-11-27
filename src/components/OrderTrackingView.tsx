import { CheckCircle2, Package, Search, Truck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { storeApi } from '../services/api.ts';
import type { Order, OrderStatus } from '../types/store.ts';

interface OrderTrackingViewProps {
  initialCode?: string;
  initialPhone?: string;
}

const STEPS: { status: OrderStatus; label: string; desc: string }[] = [
  { status: 'Placed', label: 'Order Placed', desc: 'Received by Nooréa Dhaka' },
  { status: 'Confirmed', label: 'Confirmed', desc: 'Quality checked & packed at Rayerbag' },
  { status: 'Shipped', label: 'Out for Delivery', desc: 'Dispatched with Dhaka / BD courier' },
  { status: 'Delivered', label: 'Delivered', desc: 'Signed & completed' },
];

export function OrderTrackingView({ initialCode = '', initialPhone = '' }: OrderTrackingViewProps) {
  const [code, setCode] = useState(initialCode);
  const [phone, setPhone] = useState(initialPhone);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const runLookup = async (lookupCode: string, lookupPhone: string) => {
    setLoading(true);
    setError('');
    try {
      const res = await storeApi.trackOrder(lookupCode, lookupPhone);
      setOrder(res.order);
    } catch (err) {
      setOrder(null);
      setError(err instanceof Error ? err.message : 'Unable to locate order.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialCode && initialPhone) {
      setCode(initialCode);
      setPhone(initialPhone);
      void runLookup(initialCode, initialPhone);
    }
  }, [initialCode, initialPhone]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runLookup(code.trim(), phone.trim());
  };

  const activeStepIndex = order
    ? STEPS.findIndex((s) => s.status === order.status)
    : -1;

  return (
    <section className="max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <div className="space-y-2 text-center max-w-xl mx-auto">
        <p className="text-xs tracking-[0.14em] uppercase text-[#8A7366]">
          Live Parcel Verification
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#261C17]">
          Track Your Order
        </h1>
        <p className="text-sm text-[#5B4D45]">
          Enter your Nooréa order code and mobile number used at checkout to check packing and courier status.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-[#F2ECE4] border border-[#DDD3C6] p-6 sm:p-8 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <input
            type="text"
            required
            placeholder="Order Code (e.g. NR-2026-1001)"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="sm:col-span-5 px-4 py-3 bg-[#FAF7F2] border border-[#DDD3C6] text-sm text-[#261C17] focus:outline-none focus:border-[#261C17]"
          />
          <input
            type="tel"
            required
            placeholder="Phone Number (e.g. 01712345678)"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="sm:col-span-5 px-4 py-3 bg-[#FAF7F2] border border-[#DDD3C6] text-sm text-[#261C17] focus:outline-none focus:border-[#261C17]"
          />
          <button
            type="submit"
            disabled={loading}
            className="sm:col-span-2 inline-flex items-center justify-center gap-2 py-3 px-4 bg-[#261C17] text-[#FAF7F2] text-sm font-medium hover:bg-[#3B2C24] cursor-pointer"
          >
            <Search className="w-4 h-4" />
            <span>{loading ? '...' : 'Track'}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-[#6D5D54]">
          <span>Sample orders to preview:</span>
          <button
            type="button"
            onClick={() => {
              setCode('NR-2026-1001');
              setPhone('01712345678');
              void runLookup('NR-2026-1001', '01712345678');
            }}
            className="underline underline-offset-4 text-[#261C17] hover:text-[#B99156] cursor-pointer tabular-nums"
          >
            NR-2026-1001 (Shipped · bKash)
          </button>
          <button
            type="button"
            onClick={() => {
              setCode('NR-2026-1002');
              setPhone('01819876543');
              void runLookup('NR-2026-1002', '01819876543');
            }}
            className="underline underline-offset-4 text-[#261C17] hover:text-[#B99156] cursor-pointer tabular-nums"
          >
            NR-2026-1002 (Confirmed · COD)
          </button>
        </div>

        {error && <p className="text-sm text-red-700 font-medium">{error}</p>}
      </form>

      {order && (
        <div className="bg-[#FAF7F2] border border-[#DDD3C6] p-6 sm:p-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E3D9CD]">
            <div>
              <p className="text-xs uppercase tracking-[0.12em] text-[#8A7366]">
                Order Reference
              </p>
              <h2 className="font-display text-3xl font-semibold text-[#261C17] tabular-nums">
                {order.orderCode}
              </h2>
              <p className="text-xs text-[#5B4D45] mt-1">
                {order.customerName} · {order.deliveryZone} · {order.paymentMethod} ({order.paymentStatus})
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs text-[#8A7366]">Current Status</p>
              <p className="text-lg font-semibold text-[#261C17]">{order.status}</p>
              <p className="text-xs text-[#6D5D54] tabular-nums">
                Updated {new Date(order.updatedAt).toLocaleDateString()}
              </p>
            </div>
          </div>

          {/* Progress Steps */}
          {order.status === 'Cancelled' ? (
            <div className="p-4 bg-[#F2ECE4] border border-[#DDD3C6] text-sm text-[#261C17]">
              This order has been cancelled. Contact our Rayerbag desk at +880 1711-004892 for assistance.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              {STEPS.map((step, idx) => {
                const completed = activeStepIndex >= idx;
                return (
                  <div
                    key={step.status}
                    className={`p-4 border ${
                      completed
                        ? 'bg-[#F2ECE4] border-[#B99156]'
                        : 'bg-[#FAF7F2] border-[#E3D9CD] opacity-60'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold tabular-nums text-[#8A7366]">
                        0{idx + 1}
                      </span>
                      {idx === 2 ? (
                        <Truck className="w-4 h-4 text-[#B99156]" />
                      ) : idx === 1 ? (
                        <Package className="w-4 h-4 text-[#B99156]" />
                      ) : (
                        <CheckCircle2
                          className={`w-4 h-4 ${
                            completed ? 'text-[#B99156]' : 'text-[#C9B9A6]'
                          }`}
                        />
                      )}
                    </div>
                    <p className="text-sm font-semibold text-[#261C17]">{step.label}</p>
                    <p className="text-xs text-[#5B4D45] mt-1">{step.desc}</p>
                  </div>
                );
              })}
            </div>
          )}

          {/* Items */}
          <div className="space-y-3 pt-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8A7366]">
              Items in Parcel
            </h3>
            {order.items.map((item) => (
              <div
                key={`${item.productId}-${item.size}`}
                className="flex items-center justify-between gap-4 py-3 border-b border-[#E9E0D5] text-sm"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="w-12 h-14 object-cover bg-[#E6DDD2]"
                  />
                  <div>
                    <p className="font-medium text-[#261C17]">{item.name}</p>
                    <p className="text-xs text-[#6D5D54]">
                      Size {item.size} · {item.color} · Qty {item.quantity}
                    </p>
                  </div>
                </div>
                <span className="font-semibold text-[#261C17] tabular-nums">
                  ৳{(item.price * item.quantity).toLocaleString()}
                </span>
              </div>
            ))}

            <div className="flex justify-between pt-2 text-base font-semibold text-[#261C17] tabular-nums">
              <span>Order Total</span>
              <span>৳{order.total.toLocaleString()}</span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
