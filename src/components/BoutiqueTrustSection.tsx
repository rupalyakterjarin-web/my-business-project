import { Facebook, MapPin, MessageCircle, ShieldCheck, Star, Truck } from 'lucide-react';
import { STORE_INFO, STUDIO_IMAGE_ASSETS } from '../data/seedCatalog.ts';
import type { AppView } from './Navbar.tsx';

interface BoutiqueTrustSectionProps {
  onNavigate: (view: AppView) => void;
}

export function BoutiqueTrustSection({ onNavigate }: BoutiqueTrustSectionProps) {
  return (
    <>
      {/* Section 2: Rayerbag Physical Boutique + WhatsApp/Facebook Concierge */}
      <section className="bg-[#F2ECE4] border-y border-[#E3D9CD]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 aspect-[4/3] bg-[#E6DDD2] overflow-hidden">
            <img
              src={STUDIO_IMAGE_ASSETS.pakistani}
              alt="Nooréa Dhaka boutique craftsmanship in Rayerbag"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs tracking-[0.14em] uppercase text-[#8A7366]">
              Rayerbag Flagship &amp; Online Atelier
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#261C17] text-balance">
              Shop online with confidence, or visit our Rayerbag boutique in person.
            </h2>
            <p className="text-[15px] leading-relaxed text-[#5B4D45]">
              Located at House 14, Road 3, Rayerbag, Dhaka—try silhouettes in our private fitting lounge, request bespoke sleeve or length adjustments, or order nationwide with Cash on Delivery, bKash, Nagad, and Rocket.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 text-xs text-[#4A3D36]">
              <div className="bg-[#FAF7F2] border border-[#DDD3C6] p-4 space-y-1">
                <div className="flex items-center gap-2 font-semibold text-[#261C17]">
                  <Truck className="w-4 h-4 text-[#B99156]" />
                  <span>Fast Dhaka &amp; BD Delivery</span>
                </div>
                <p>24–48h inside Dhaka (free over ৳3,500) · 3–5 days nationwide.</p>
              </div>
              <div className="bg-[#FAF7F2] border border-[#DDD3C6] p-4 space-y-1">
                <div className="flex items-center gap-2 font-semibold text-[#261C17]">
                  <ShieldCheck className="w-4 h-4 text-[#B99156]" />
                  <span>7-Day Easy Exchange</span>
                </div>
                <p>Check parcel on arrival · Effortless size exchange at Rayerbag or via courier.</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('store')}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#261C17] text-[#FAF7F2] text-xs font-medium hover:bg-[#3B2C24] transition-colors cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>Visit Rayerbag Store</span>
              </button>

              <a
                href={`https://wa.me/${STORE_INFO.whatsappNumber}?text=${encodeURIComponent('Assalamu Alaikum Nooréa Dhaka! Please share today’s new arrivals.')}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#C9B9A6] bg-[#FAF7F2] text-[#261C17] text-xs font-medium hover:bg-[#EAE1D5] transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#9A743E]" />
                <span>WhatsApp Order</span>
              </a>

              <a
                href={STORE_INFO.facebookUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#C9B9A6] bg-[#FAF7F2] text-[#261C17] text-xs font-medium hover:bg-[#EAE1D5] transition-colors"
              >
                <Facebook className="w-3.5 h-3.5 text-[#9A743E]" />
                <span>Facebook Page</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Verified Bangladeshi Customer Testimonials */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs tracking-[0.14em] uppercase text-[#8A7366]">
              Worn Across Bangladesh
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#261C17]">
              Loved by Women from Dhaka to Sylhet
            </h2>
          </div>
          <p className="text-xs text-[#6D5D54] tabular-nums">
            4.9 / 5.0 average across 380+ verified orders
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              name: 'Tasnim Rahman',
              location: 'Dhanmondi, Dhaka',
              item: 'Suraiya Muslin Three-Piece',
              quote:
                'Before Nooréa, finding soft muslin that did not feel stiff after one wash was difficult. Their mulmul lining and zari finishing feel effortlessly refined.',
            },
            {
              name: 'Farzana Kabir',
              location: 'Gulshan, Dhaka',
              item: 'Sonargaon Dhakai Jamdani Saree',
              quote:
                'Ordered with bKash for a family reception. The champagne Jamdani weave arrived in crisp boutique packaging within 24 hours.',
            },
            {
              name: 'Sumaiya Islam',
              location: 'Zindabazar, Sylhet',
              item: 'Noor Satin-Crepe Modest Dress',
              quote:
                'Opaque, breezy, and comes with a matching chiffon hijab in the exact warm taupe tone. My go-to brand for modest occasion wear.',
            },
          ].map((t) => (
            <div
              key={t.name}
              className="bg-[#F2ECE4] border border-[#E3D9CD] p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-[#B99156] text-[#B99156]" />
                  ))}
                </div>
                <p className="text-sm leading-relaxed text-[#3B2C24]">“{t.quote}”</p>
              </div>
              <div className="pt-3 border-t border-[#E3D9CD] text-xs">
                <p className="font-semibold text-[#261C17]">{t.name}</p>
                <p className="text-[#6D5D54]">
                  {t.location} · {t.item}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
