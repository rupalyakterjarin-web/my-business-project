import { Facebook, Lock, MapPin, MessageCircle, Phone } from 'lucide-react';
import { PRODUCT_CATEGORIES, STORE_INFO } from '../data/seedCatalog.ts';
import type { CategoryFilter } from '../types/store.ts';
import type { AppView } from './Navbar.tsx';

interface FooterProps {
  onNavigate: (view: AppView) => void;
  onSelectCategory: (cat: CategoryFilter) => void;
}

export function Footer({ onNavigate, onSelectCategory }: FooterProps) {
  const handleCatClick = (cat: CategoryFilter) => {
    onSelectCategory(cat);
    onNavigate('home');
    setTimeout(() => {
      document.getElementById('collections-section')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  return (
    <footer className="bg-[#261C17] text-[#E6DDD2] border-t border-[#3B2C24]">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand Column */}
        <div className="space-y-4">
          <h3 className="font-display text-2xl font-semibold text-[#FAF7F2]">
            {STORE_INFO.brandName}
          </h3>
          <p className="text-sm leading-relaxed text-[#C9BBB0]">
            {STORE_INFO.slogan} Curated Bangladeshi women&apos;s couture, everyday kurtis, and modest fashion from Rayerbag, Dhaka.
          </p>
          <div className="flex items-center gap-3 pt-1">
            <a
              href={`https://wa.me/${STORE_INFO.whatsappNumber}?text=${encodeURIComponent('Assalamu Alaikum Nooréa Dhaka, I would like styling assistance.')}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#362821] text-xs text-[#FAF7F2] hover:bg-[#B99156] transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </a>
            <a
              href={STORE_INFO.facebookUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#362821] text-xs text-[#FAF7F2] hover:bg-[#B99156] transition-colors"
            >
              <Facebook className="w-3.5 h-3.5" />
              <span>Facebook</span>
            </a>
          </div>
        </div>

        {/* Categories */}
        <div className="space-y-3">
          <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#B99156]">
            Collections
          </p>
          <ul className="grid grid-cols-1 gap-2 text-sm text-[#D6C9BE]">
            {PRODUCT_CATEGORIES.slice(0, 7).map((cat) => (
              <li key={cat}>
                <button
                  type="button"
                  onClick={() => handleCatClick(cat)}
                  className="hover:text-white transition-colors text-left cursor-pointer"
                >
                  {cat}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Customer Care */}
        <div className="space-y-3">
          <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#B99156]">
            Customer Care
          </p>
          <ul className="space-y-2 text-sm text-[#D6C9BE]">
            <li>
              <button
                type="button"
                onClick={() => onNavigate('track')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Track Your Order
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('store')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Rayerbag Flagship Boutique
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                About &amp; Brand Identity
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Delivery &amp; 7-Day Returns
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className="inline-flex items-center gap-1.5 text-[#E8CFCB] hover:text-white transition-colors cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Store Admin Dashboard</span>
              </button>
            </li>
          </ul>
        </div>

        {/* Physical Store & Payments */}
        <div className="space-y-4 text-sm text-[#D6C9BE]">
          <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#B99156]">
            Visit Rayerbag Boutique
          </p>
          <div className="flex items-start gap-2.5">
            <MapPin className="w-4 h-4 text-[#B99156] shrink-0 mt-0.5" />
            <span>{STORE_INFO.address}</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Phone className="w-4 h-4 text-[#B99156] shrink-0" />
            <span className="tabular-nums">{STORE_INFO.phoneDisplay}</span>
          </div>
          <div className="pt-2 border-t border-[#3B2C24]">
            <p className="text-xs text-[#A9988C] mb-1.5">Accepted in Bangladesh</p>
            <p className="text-xs font-medium text-[#FAF7F2]">
              bKash · Nagad · Rocket · Cash on Delivery
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-[#3B2C24]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#A9988C]">
          <p>© {new Date().getFullYear()} Nooréa Dhaka. All rights reserved.</p>
          <p>Rayerbag, Kadamtali, Dhaka-1362 · Nationwide Courier &amp; Store Pickup</p>
        </div>
      </div>
    </footer>
  );
}
