import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { storeApi } from '../services/api.ts';
import type { CartItem } from '../types/store.ts';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  appliedPromo: { code: string; discountPercent: number } | null;
  onApplyPromo: (promo: { code: string; discountPercent: number } | null) => void;
  onClose: () => void;
  onUpdateQty: (productId: string, size: string, color: string, delta: number) => void;
  onRemoveItem: (productId: string, size: string, color: string) => void;
  onCheckout: () => void;
}

export function CartDrawer({
  open,
  items,
  appliedPromo,
  onApplyPromo,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onCheckout,
}: CartDrawerProps) {
  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState('');
  const [checkingPromo, setCheckingPromo] = useState(false);

  if (!open) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountAmount = appliedPromo
    ? Math.round((subtotal * appliedPromo.discountPercent) / 100)
    : 0;
  const freeDhakaThreshold = 3500;
  const remainingForFree = Math.max(0, freeDhakaThreshold - subtotal);

  const handleApplyPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    setCheckingPromo(true);
    setPromoError('');
    try {
      const res = await storeApi.validatePromo(promoInput.trim(), subtotal);
      onApplyPromo({ code: res.code, discountPercent: res.discountPercent });
      setPromoInput('');
    } catch (err) {
      setPromoError(err instanceof Error ? err.message : 'Invalid promo code.');
    } finally {
      setCheckingPromo(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#261C17]/50 backdrop-blur-xs">
      <div className="w-full max-w-md bg-[#FAF7F2] h-full flex flex-col border-l border-[#DDD3C6] shadow-2xl">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#E3D9CD] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-4 h-4 text-[#261C17]" />
            <h2 className="font-display text-2xl font-semibold text-[#261C17]">
              Shopping Bag
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="p-1.5 text-[#261C17] hover:bg-[#F2ECE4] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Dhaka Delivery Progress */}
        {items.length > 0 && (
          <div className="px-6 py-3 bg-[#F2ECE4] border-b border-[#E3D9CD] text-xs text-[#5B4D45]">
            {remainingForFree === 0 ? (
              <p className="font-medium text-[#261C17]">
                You unlocked complimentary Dhaka City delivery!
              </p>
            ) : (
              <p className="tabular-nums">
                Add <strong className="text-[#261C17]">৳{remainingForFree.toLocaleString()}</strong> more for complimentary Dhaka delivery.
              </p>
            )}
          </div>
        )}

        {/* Item List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {items.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <p className="font-display text-2xl text-[#261C17]">Your bag is empty</p>
              <p className="text-sm text-[#6D5D54]">
                Discover Three-Piece edits, Dhakai Jamdani Sarees, and Everyday Kurtis.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={`${item.productId}-${item.size}-${item.color}`}
                className="flex gap-4 pb-5 border-b border-[#E9E0D5]"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  referrerPolicy="no-referrer"
                  className="w-20 h-24 object-cover bg-[#EAE1D5] shrink-0"
                />
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[#261C17] truncate">
                        {item.name}
                      </h3>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.productId, item.size, item.color)}
                        aria-label={`Remove ${item.name}`}
                        className="text-[#8A7366] hover:text-[#261C17] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-xs text-[#6D5D54] mt-0.5">
                      Size {item.size} · {item.color}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center border border-[#DDD3C6]">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateQty(item.productId, item.size, item.color, -1)
                        }
                        className="p-1.5 text-[#261C17] hover:bg-[#F2ECE4] cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2.5 text-xs font-medium tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateQty(item.productId, item.size, item.color, 1)
                        }
                        className="p-1.5 text-[#261C17] hover:bg-[#F2ECE4] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="text-sm font-semibold text-[#261C17] tabular-nums">
                      ৳{(item.price * item.quantity).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Promo + Totals + Checkout */}
        {items.length > 0 && (
          <div className="border-t border-[#E3D9CD] bg-[#F2ECE4] p-6 space-y-4">
            <form onSubmit={handleApplyPromo} className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-3.5 h-3.5 text-[#8A7366] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Promo code (try NOOREA10)"
                  className="w-full pl-8 pr-3 py-2 bg-[#FAF7F2] border border-[#DDD3C6] text-xs text-[#261C17] focus:outline-none focus:border-[#261C17]"
                />
              </div>
              <button
                type="submit"
                disabled={checkingPromo}
                className="px-4 py-2 bg-[#261C17] text-[#FAF7F2] text-xs font-medium hover:bg-[#3B2C24] cursor-pointer"
              >
                Apply
              </button>
            </form>

            {promoError && <p className="text-xs text-red-700">{promoError}</p>}
            {appliedPromo && (
              <div className="flex items-center justify-between text-xs text-[#261C17]">
                <span>
                  Promo <strong>{appliedPromo.code}</strong> ({appliedPromo.discountPercent}% off)
                </span>
                <button
                  type="button"
                  onClick={() => onApplyPromo(null)}
                  className="underline cursor-pointer"
                >
                  Remove
                </button>
              </div>
            )}

            <div className="space-y-1.5 text-sm tabular-nums">
              <div className="flex justify-between text-[#5B4D45]">
                <span>Subtotal</span>
                <span>৳{subtotal.toLocaleString()}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-[#9A743E]">
                  <span>Campaign Discount</span>
                  <span>-৳{discountAmount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between font-semibold text-[#261C17] pt-2 border-t border-[#DDD3C6]">
                <span>Estimated Total (before courier)</span>
                <span>৳{(subtotal - discountAmount).toLocaleString()}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onCheckout}
              className="w-full py-3.5 px-6 bg-[#261C17] text-[#FAF7F2] text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-[#3B2C24] transition-colors cursor-pointer"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
