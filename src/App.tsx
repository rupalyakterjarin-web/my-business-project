import { useCallback, useEffect, useMemo, useState } from 'react';
import { AboutAndBrandView } from './components/AboutAndBrandView.tsx';
import { AdminDashboardView } from './components/AdminDashboardView.tsx';
import { AuthModal } from './components/AuthModal.tsx';
import { BoutiqueTrustSection } from './components/BoutiqueTrustSection.tsx';
import { CartDrawer } from './components/CartDrawer.tsx';
import { CatalogSection } from './components/CatalogSection.tsx';
import { CheckoutModal } from './components/CheckoutModal.tsx';
import { Footer } from './components/Footer.tsx';
import { HeroSection } from './components/HeroSection.tsx';
import { Navbar, type AppView } from './components/Navbar.tsx';
import { OrderTrackingView } from './components/OrderTrackingView.tsx';
import { ProductDetailModal } from './components/ProductDetailModal.tsx';
import { StoreAndContactView } from './components/StoreAndContactView.tsx';
import { INITIAL_CAMPAIGNS, INITIAL_PRODUCTS } from './data/seedCatalog.ts';
import { hasCustomerToken, storeApi } from './services/api.ts';
import type {
  CartItem,
  CategoryFilter,
  CustomerUser,
  Order,
  Product,
  PromoCampaign,
} from './types/store.ts';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('home');
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [campaigns, setCampaigns] = useState<PromoCampaign[]>(INITIAL_CAMPAIGNS);

  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [appliedPromo, setAppliedPromo] = useState<{
    code: string;
    discountPercent: number;
  } | null>(null);

  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [customer, setCustomer] = useState<CustomerUser | null>(null);
  const [customerOrders, setCustomerOrders] = useState<Order[]>([]);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authInitialTab, setAuthInitialTab] = useState<'account' | 'wishlist'>('account');

  const [trackPrefill, setTrackPrefill] = useState<{ code: string; phone: string }>({
    code: '',
    phone: '',
  });
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? '' : prev));
    }, 2800);
  };

  const refreshStorefront = useCallback(async () => {
    try {
      const data = await storeApi.getStorefront();
      setProducts(data.products);
      setCampaigns(data.campaigns);
    } catch {
      // Keep fallback seeded catalog if initial fetch fails
    }
  }, []);

  useEffect(() => {
    void refreshStorefront();
  }, [refreshStorefront]);

  // Update SEO document title per view
  useEffect(() => {
    const titles: Record<AppView, string> = {
      home: 'Nooréa Dhaka — Women’s Luxury Fashion & Boutique in Rayerbag, Dhaka',
      track: 'Track Your Order — Nooréa Dhaka',
      store: 'Rayerbag Flagship Boutique — Nooréa Dhaka',
      about: 'About & Brand Identity — Nooréa Dhaka',
      contact: 'Contact Us, Delivery & Return Policy — Nooréa Dhaka',
      admin: 'Admin Dashboard — Nooréa Dhaka',
    };
    document.title = titles[activeView];
  }, [activeView]);

  const activeBanner = useMemo(
    () => campaigns.find((c) => c.active && c.bannerActive)?.bannerText,
    [campaigns]
  );

  const addToCart = (
    product: Product,
    size: string,
    color = product.colors[0]?.name || 'Warm Ivory',
    quantity = 1
  ) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (item) =>
          item.productId === product.id &&
          item.size === size &&
          item.color === color
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = {
          ...next[idx],
          quantity: Math.min(product.stock, next[idx].quantity + quantity),
        };
        return next;
      }
      return [
        ...prev,
        {
          productId: product.id,
          sku: product.sku,
          name: product.name,
          category: product.category,
          price: product.price,
          originalPrice: product.originalPrice,
          size,
          color,
          quantity,
          image: product.images[0],
        },
      ];
    });
    setCartOpen(true);
    showToast(`Added ${product.name} (${size}) to your bag`);
  };

  const updateCartQty = (
    productId: string,
    size: string,
    color: string,
    delta: number
  ) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (
            item.productId === productId &&
            item.size === size &&
            item.color === color
          ) {
            return { ...item, quantity: item.quantity + delta };
          }
          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const removeCartItem = (productId: string, size: string, color: string) => {
    setCart((prev) =>
      prev.filter(
        (item) =>
          !(
            item.productId === productId &&
            item.size === size &&
            item.color === color
          )
      )
    );
  };

  const toggleWishlist = async (productId: string) => {
    const exists = wishlistIds.includes(productId);
    const next = exists
      ? wishlistIds.filter((id) => id !== productId)
      : [...wishlistIds, productId];
    setWishlistIds(next);
    showToast(exists ? 'Removed from wishlist' : 'Saved to wishlist');

    if (customer && hasCustomerToken()) {
      try {
        const res = await storeApi.syncWishlist(next);
        setCustomer(res.user);
      } catch {
        // Non-blocking sync
      }
    }
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const wishlistProducts = useMemo(
    () => products.filter((p) => wishlistIds.includes(p.id)),
    [products, wishlistIds]
  );

  const navigateTo = (view: AppView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#261C17]">
      <Navbar
        activeView={activeView}
        onNavigate={navigateTo}
        onSelectCategory={(cat) => setSelectedCategory(cat)}
        onOpenSearch={() => {
          setActiveView('home');
          setTimeout(() => {
            document.getElementById('catalog-search-input')?.focus();
            document.getElementById('collections-section')?.scrollIntoView({ behavior: 'smooth' });
          }, 80);
        }}
        onOpenCart={() => setCartOpen(true)}
        onOpenWishlist={() => {
          setAuthInitialTab('wishlist');
          setAuthModalOpen(true);
        }}
        onOpenAuth={() => {
          setAuthInitialTab('account');
          setAuthModalOpen(true);
        }}
        cartCount={cartCount}
        wishlistCount={wishlistIds.length}
        customerName={customer?.name}
        bannerText={activeBanner}
      />

      <main className="flex-1">
        {activeView === 'home' && (
          <>
            <HeroSection
              onExploreCategory={(cat) => setSelectedCategory(cat)}
              onVisitStore={() => navigateTo('store')}
            />
            <CatalogSection
              products={products}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              wishlistIds={wishlistIds}
              onToggleWishlist={toggleWishlist}
              onOpenProduct={(p) => setActiveProduct(p)}
              onQuickAdd={(p, sz) => addToCart(p, sz)}
            />
            <BoutiqueTrustSection onNavigate={navigateTo} />
          </>
        )}

        {activeView === 'track' && (
          <OrderTrackingView
            initialCode={trackPrefill.code}
            initialPhone={trackPrefill.phone}
          />
        )}

        {activeView === 'about' && <AboutAndBrandView />}

        {activeView === 'store' && <StoreAndContactView mode="store" />}

        {activeView === 'contact' && <StoreAndContactView mode="contact" />}

        {activeView === 'admin' && (
          <AdminDashboardView onStorefrontRefresh={() => void refreshStorefront()} />
        )}
      </main>

      <Footer
        onNavigate={navigateTo}
        onSelectCategory={(cat) => setSelectedCategory(cat)}
      />

      {/* Product Detail Modal */}
      {activeProduct && (
        <ProductDetailModal
          product={activeProduct}
          isWished={wishlistIds.includes(activeProduct.id)}
          onClose={() => setActiveProduct(null)}
          onAddToCart={(p, sz, col, qty) => addToCart(p, sz, col, qty)}
          onToggleWishlist={toggleWishlist}
          onProductUpdated={(updated) => {
            setActiveProduct(updated);
            setProducts((prev) =>
              prev.map((item) => (item.id === updated.id ? updated : item))
            );
          }}
          defaultAuthorName={customer?.name}
        />
      )}

      {/* Shopping Bag Drawer */}
      <CartDrawer
        open={cartOpen}
        items={cart}
        appliedPromo={appliedPromo}
        onApplyPromo={setAppliedPromo}
        onClose={() => setCartOpen(false)}
        onUpdateQty={updateCartQty}
        onRemoveItem={removeCartItem}
        onCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      {/* Checkout Modal */}
      {checkoutOpen && (
        <CheckoutModal
          items={cart}
          appliedPromo={appliedPromo}
          customer={customer}
          onClose={() => setCheckoutOpen(false)}
          onOrderSuccess={(order, updatedProducts) => {
            setProducts(updatedProducts);
            setCart([]);
            setAppliedPromo(null);
            if (customer) {
              setCustomerOrders((prev) => [order, ...prev]);
            }
          }}
          onTrackOrder={(orderCode, phone) => {
            setTrackPrefill({ code: orderCode, phone });
            navigateTo('track');
          }}
        />
      )}

      {/* Customer Account & Wishlist Modal */}
      <AuthModal
        open={authModalOpen}
        customer={customer}
        customerOrders={customerOrders}
        wishlistProducts={wishlistProducts}
        initialTab={authInitialTab}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={(user, orders) => {
          setCustomer(user);
          setCustomerOrders(orders);
          if (user.wishlistIds.length > 0) {
            setWishlistIds((prev) => Array.from(new Set([...prev, ...user.wishlistIds])));
          }
          showToast(`Welcome back, ${user.name}`);
        }}
        onLogout={() => {
          setCustomer(null);
          setCustomerOrders([]);
          showToast('Signed out');
        }}
        onOpenProduct={(p) => setActiveProduct(p)}
        onTrackOrder={(orderCode, phone) => {
          setTrackPrefill({ code: orderCode, phone });
          navigateTo('track');
        }}
      />

      {/* Subtle Toast Confirmation */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 bg-[#261C17] text-[#FAF7F2] px-5 py-3 text-xs font-medium shadow-xl border border-[#B99156]/40"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
