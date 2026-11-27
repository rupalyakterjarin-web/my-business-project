import { ChevronDown, Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useState } from 'react';
import { COLLECTION_TAGS, PRODUCT_CATEGORIES } from '../data/seedCatalog.ts';
import type { CategoryFilter } from '../types/store.ts';

export type AppView = 'home' | 'track' | 'store' | 'about' | 'contact' | 'admin';

interface NavbarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onSelectCategory: (category: CategoryFilter) => void;
  onOpenSearch: () => void;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
  onOpenAuth: () => void;
  cartCount: number;
  wishlistCount: number;
  customerName?: string;
  bannerText?: string;
}

export function Navbar({
  activeView,
  onNavigate,
  onSelectCategory,
  onOpenSearch,
  onOpenCart,
  onOpenWishlist,
  onOpenAuth,
  cartCount,
  wishlistCount,
  customerName,
  bannerText,
}: NavbarProps) {
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleCategoryPick = (cat: CategoryFilter) => {
    onSelectCategory(cat);
    onNavigate('home');
    setMegaOpen(false);
    setMobileOpen(false);
    setTimeout(() => {
      document.getElementById('collections-section')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  return (
    <div className="sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E3D9CD]">
      {bannerText && !bannerDismissed && (
        <div className="bg-[#261C17] text-[#FAF7F2] px-4 py-1.5 text-xs flex items-center justify-center relative">
          <p className="text-center tracking-wide pr-6 truncate">{bannerText}</p>
          <button
            type="button"
            onClick={() => setBannerDismissed(true)}
            aria-label="Dismiss promotional announcement"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#E8CFCB] hover:text-white transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <header
        className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8"
        onMouseLeave={() => setMegaOpen(false)}
      >
        {/* Zone 1: Single-line Brand Wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="lg:hidden p-2 -ml-2 text-[#261C17] hover:bg-[#F2ECE4] transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <button
            type="button"
            onClick={() => {
              onSelectCategory('All');
              onNavigate('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-display text-2xl sm:text-[26px] font-semibold tracking-tight text-[#261C17] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Nooréa Dhaka
          </button>
        </div>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#5B4D45]">
          <button
            type="button"
            onClick={() => handleCategoryPick('All')}
            className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors cursor-pointer ${
              activeView === 'home'
                ? 'text-[#261C17] border-[#B99156]'
                : 'border-transparent hover:text-[#261C17] hover:border-[#D4C5B3]'
            }`}
          >
            Collections
          </button>

          <div
            className="relative"
            onMouseEnter={() => setMegaOpen(true)}
          >
            <button
              type="button"
              onClick={() => setMegaOpen((prev) => !prev)}
              className="flex items-center gap-1 whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:text-[#261C17] transition-colors cursor-pointer"
            >
              <span>Categories</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>

            {megaOpen && (
              <div className="absolute left-1/2 -translate-x-1/2 top-full pt-3 w-[680px] z-50">
                <div className="bg-[#FAF7F2] border border-[#DDD3C6] shadow-xl p-6 grid grid-cols-3 gap-6">
                  <div>
                    <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#8A7366] mb-3">
                      South Asian & Festive
                    </p>
                    <ul className="space-y-2 text-sm">
                      {PRODUCT_CATEGORIES.slice(0, 6).map((cat) => (
                        <li key={cat}>
                          <button
                            type="button"
                            onClick={() => handleCategoryPick(cat)}
                            className="text-left text-[#261C17] hover:text-[#B99156] transition-colors whitespace-nowrap cursor-pointer"
                          >
                            {cat}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#8A7366] mb-3">
                      Contemporary & Modest
                    </p>
                    <ul className="space-y-2 text-sm">
                      {PRODUCT_CATEGORIES.slice(6).map((cat) => (
                        <li key={cat}>
                          <button
                            type="button"
                            onClick={() => handleCategoryPick(cat)}
                            className="text-left text-[#261C17] hover:text-[#B99156] transition-colors whitespace-nowrap cursor-pointer"
                          >
                            {cat}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-[#F2ECE4] p-4 flex flex-col justify-between">
                    <div>
                      <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#8A7366] mb-3">
                        Curated Edits
                      </p>
                      <ul className="space-y-2 text-sm">
                        {COLLECTION_TAGS.map((tag) => (
                          <li key={tag}>
                            <button
                              type="button"
                              onClick={() => handleCategoryPick(tag)}
                              className="text-left font-medium text-[#261C17] hover:text-[#B99156] transition-colors whitespace-nowrap cursor-pointer"
                            >
                              {tag}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCategoryPick('All')}
                      className="mt-4 text-xs font-semibold text-[#261C17] underline underline-offset-4 text-left cursor-pointer"
                    >
                      View all 14 categories
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigate('track')}
            className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors cursor-pointer ${
              activeView === 'track'
                ? 'text-[#261C17] border-[#B99156]'
                : 'border-transparent hover:text-[#261C17] hover:border-[#D4C5B3]'
            }`}
          >
            Track Order
          </button>

          <button
            type="button"
            onClick={() => onNavigate('store')}
            className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors cursor-pointer ${
              activeView === 'store'
                ? 'text-[#261C17] border-[#B99156]'
                : 'border-transparent hover:text-[#261C17] hover:border-[#D4C5B3]'
            }`}
          >
            Our Store
          </button>

          <button
            type="button"
            onClick={() => onNavigate('about')}
            className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors cursor-pointer ${
              activeView === 'about'
                ? 'text-[#261C17] border-[#B99156]'
                : 'border-transparent hover:text-[#261C17] hover:border-[#D4C5B3]'
            }`}
          >
            About
          </button>
        </nav>

        {/* Zone 3: Compact action utilities + primary Bag button */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search collections"
            className="p-2 text-[#261C17] hover:bg-[#F2ECE4] transition-colors cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onOpenWishlist}
            aria-label="Open wishlist"
            className="relative p-2 text-[#261C17] hover:bg-[#F2ECE4] transition-colors cursor-pointer"
          >
            <Heart className="w-4 h-4" />
            {wishlistCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 bg-[#B99156] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                {wishlistCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenAuth}
            aria-label="Account"
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium text-[#261C17] hover:bg-[#F2ECE4] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <User className="w-4 h-4" />
            <span>{customerName ? customerName.split(' ')[0] : 'Sign In'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            className="flex items-center gap-2 px-4 py-2 bg-[#261C17] text-[#FAF7F2] text-xs font-medium hover:bg-[#3B2C24] transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Bag ({cartCount})</span>
          </button>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E3D9CD] bg-[#FAF7F2] px-4 py-5 space-y-5 max-h-[80vh] overflow-y-auto">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                onNavigate('home');
                setMobileOpen(false);
              }}
              className="py-2.5 px-3 text-left text-sm font-medium bg-[#F2ECE4] text-[#261C17]"
            >
              Collections
            </button>
            <button
              type="button"
              onClick={() => {
                onNavigate('track');
                setMobileOpen(false);
              }}
              className="py-2.5 px-3 text-left text-sm font-medium bg-[#F2ECE4] text-[#261C17]"
            >
              Track Order
            </button>
            <button
              type="button"
              onClick={() => {
                onNavigate('store');
                setMobileOpen(false);
              }}
              className="py-2.5 px-3 text-left text-sm font-medium bg-[#F2ECE4] text-[#261C17]"
            >
              Rayerbag Store
            </button>
            <button
              type="button"
              onClick={() => {
                onNavigate('about');
                setMobileOpen(false);
              }}
              className="py-2.5 px-3 text-left text-sm font-medium bg-[#F2ECE4] text-[#261C17]"
            >
              About & Brand
            </button>
            <button
              type="button"
              onClick={() => {
                onNavigate('contact');
                setMobileOpen(false);
              }}
              className="py-2.5 px-3 text-left text-sm font-medium bg-[#F2ECE4] text-[#261C17]"
            >
              Contact Us
            </button>
            <button
              type="button"
              onClick={() => {
                onOpenAuth();
                setMobileOpen(false);
              }}
              className="py-2.5 px-3 text-left text-sm font-medium bg-[#F2ECE4] text-[#261C17]"
            >
              {customerName ? 'My Account' : 'Sign In / Register'}
            </button>
          </div>

          <div>
            <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#8A7366] mb-2">
              All 14 Categories
            </p>
            <div className="flex flex-wrap gap-2">
              {[...PRODUCT_CATEGORIES, ...COLLECTION_TAGS].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategoryPick(cat)}
                  className="px-3 py-1.5 text-xs bg-[#F2ECE4] text-[#261C17] hover:bg-[#E8CFCB] transition-colors"
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
