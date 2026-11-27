import { Heart, LogOut, Package, User, X } from 'lucide-react';
import { useState } from 'react';
import { setCustomerToken, storeApi } from '../services/api.ts';
import type { CustomerUser, Order, Product } from '../types/store.ts';

interface AuthModalProps {
  open: boolean;
  customer: CustomerUser | null;
  customerOrders: Order[];
  wishlistProducts: Product[];
  initialTab?: 'account' | 'wishlist';
  onClose: () => void;
  onAuthenticated: (user: CustomerUser, orders: Order[]) => void;
  onLogout: () => void;
  onOpenProduct: (product: Product) => void;
  onTrackOrder: (orderCode: string, phone: string) => void;
}

export function AuthModal({
  open,
  customer,
  customerOrders,
  wishlistProducts,
  initialTab = 'account',
  onClose,
  onAuthenticated,
  onLogout,
  onOpenProduct,
  onTrackOrder,
}: AuthModalProps) {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [tab, setTab] = useState<'account' | 'wishlist'>(initialTab);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Dhaka');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (authMode === 'register') {
        const res = await storeApi.registerCustomer({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
          city: city.trim() || 'Dhaka',
          address: address.trim(),
        });
        setCustomerToken(res.token);
        onAuthenticated(res.user, res.orders);
      } else {
        const res = await storeApi.loginCustomer({
          email: email.trim(),
          password,
        });
        setCustomerToken(res.token);
        onAuthenticated(res.user, res.orders);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#261C17]/60 backdrop-blur-xs overflow-y-auto p-3 sm:p-6 flex items-start justify-center">
      <div className="bg-[#FAF7F2] border border-[#DDD3C6] w-full max-w-[680px] my-8 shadow-2xl">
        <div className="px-6 py-4 border-b border-[#E3D9CD] flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setTab('account')}
              className={`inline-flex items-center gap-1.5 text-sm font-medium pb-1 border-b cursor-pointer ${
                tab === 'account'
                  ? 'text-[#261C17] border-[#B99156]'
                  : 'text-[#7A665A] border-transparent'
              }`}
            >
              <User className="w-4 h-4" />
              <span>{customer ? 'My Profile & Orders' : 'Customer Account'}</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('wishlist')}
              className={`inline-flex items-center gap-1.5 text-sm font-medium pb-1 border-b cursor-pointer ${
                tab === 'wishlist'
                  ? 'text-[#261C17] border-[#B99156]'
                  : 'text-[#7A665A] border-transparent'
              }`}
            >
              <Heart className="w-4 h-4" />
              <span className="tabular-nums">Wishlist ({wishlistProducts.length})</span>
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 text-[#261C17] hover:bg-[#F2ECE4] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8">
          {tab === 'wishlist' ? (
            <div className="space-y-4">
              {wishlistProducts.length === 0 ? (
                <div className="py-10 text-center space-y-2">
                  <p className="font-display text-2xl text-[#261C17]">No saved pieces yet</p>
                  <p className="text-sm text-[#6D5D54]">
                    Tap the heart icon on any Nooréa silhouette to save it here.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {wishlistProducts.map((p) => (
                    <div
                      key={p.id}
                      className="flex gap-3 bg-[#F2ECE4] border border-[#E3D9CD] p-3"
                    >
                      <img
                        src={p.images[0]}
                        alt={p.name}
                        referrerPolicy="no-referrer"
                        className="w-16 h-20 object-cover bg-[#E6DDD2] shrink-0"
                      />
                      <div className="flex flex-col justify-between min-w-0">
                        <div>
                          <p className="text-sm font-semibold text-[#261C17] truncate">
                            {p.name}
                          </p>
                          <p className="text-xs text-[#6D5D54] tabular-nums">
                            ৳{p.price.toLocaleString()}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onOpenProduct(p);
                            onClose();
                          }}
                          className="text-xs font-medium text-[#261C17] underline underline-offset-4 text-left cursor-pointer"
                        >
                          Select Size &amp; View
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : customer ? (
            <div className="space-y-6">
              <div className="flex items-start justify-between gap-4 bg-[#F2ECE4] border border-[#DDD3C6] p-5">
                <div>
                  <h3 className="font-display text-2xl font-semibold text-[#261C17]">
                    {customer.name}
                  </h3>
                  <p className="text-xs text-[#5B4D45] mt-1">
                    {customer.email} · {customer.phone}
                  </p>
                  {customer.address && (
                    <p className="text-xs text-[#6D5D54] mt-1">
                      {customer.address}, {customer.city}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCustomerToken(null);
                    onLogout();
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#C9B9A6] text-xs font-medium text-[#261C17] hover:bg-[#EAE1D5] cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#8A7366]">
                  <Package className="w-3.5 h-3.5" />
                  <span>Your Order History ({customerOrders.length})</span>
                </div>
                {customerOrders.length === 0 ? (
                  <p className="text-sm text-[#6D5D54]">
                    No orders placed with this account yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {customerOrders.map((ord) => (
                      <div
                        key={ord.id}
                        className="flex flex-wrap items-center justify-between gap-3 p-4 bg-[#F2ECE4] border border-[#E3D9CD] text-xs"
                      >
                        <div>
                          <p className="font-semibold text-[#261C17] tabular-nums">
                            {ord.orderCode} · ৳{ord.total.toLocaleString()}
                          </p>
                          <p className="text-[#6D5D54]">
                            {ord.status} · {ord.paymentMethod} ({ord.paymentStatus})
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onTrackOrder(ord.orderCode, ord.phone);
                            onClose();
                          }}
                          className="px-3 py-1.5 bg-[#261C17] text-[#FAF7F2] font-medium cursor-pointer"
                        >
                          Track
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <form onSubmit={handleAuthSubmit} className="space-y-4">
              <div className="flex border-b border-[#E3D9CD] pb-3 gap-6 text-sm font-medium">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setError('');
                  }}
                  className={`cursor-pointer ${
                    authMode === 'login' ? 'text-[#261C17] font-semibold' : 'text-[#8A7366]'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('register');
                    setError('');
                  }}
                  className={`cursor-pointer ${
                    authMode === 'register' ? 'text-[#261C17] font-semibold' : 'text-[#8A7366]'
                  }`}
                >
                  Create Customer Account
                </button>
              </div>

              {authMode === 'register' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Full Name *"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="px-3.5 py-2.5 bg-[#F2ECE4] border border-[#DDD3C6] text-sm text-[#261C17] focus:outline-none focus:border-[#261C17]"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="Phone (01XXXXXXXXX) *"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="px-3.5 py-2.5 bg-[#F2ECE4] border border-[#DDD3C6] text-sm text-[#261C17] focus:outline-none focus:border-[#261C17]"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="email"
                  required
                  placeholder="Email Address *"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="px-3.5 py-2.5 bg-[#F2ECE4] border border-[#DDD3C6] text-sm text-[#261C17] focus:outline-none focus:border-[#261C17]"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Password (min 6 chars) *"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="px-3.5 py-2.5 bg-[#F2ECE4] border border-[#DDD3C6] text-sm text-[#261C17] focus:outline-none focus:border-[#261C17]"
                />
              </div>

              {authMode === 'register' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    placeholder="City (e.g. Dhaka)"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="px-3.5 py-2.5 bg-[#F2ECE4] border border-[#DDD3C6] text-sm text-[#261C17] focus:outline-none focus:border-[#261C17]"
                  />
                  <input
                    type="text"
                    placeholder="Saved Delivery Address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="sm:col-span-2 px-3.5 py-2.5 bg-[#F2ECE4] border border-[#DDD3C6] text-sm text-[#261C17] focus:outline-none focus:border-[#261C17]"
                  />
                </div>
              )}

              {error && <p className="text-xs font-medium text-red-700">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-[#261C17] text-[#FAF7F2] text-sm font-medium hover:bg-[#3B2C24] disabled:opacity-50 transition-colors cursor-pointer"
              >
                {loading
                  ? 'Please wait...'
                  : authMode === 'register'
                  ? 'Register & Sign In'
                  : 'Sign In to Nooréa'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
