import { ArrowRight, MapPin } from 'lucide-react';
import { STUDIO_IMAGE_ASSETS } from '../data/seedCatalog.ts';
import type { CategoryFilter } from '../types/store.ts';

interface HeroSectionProps {
  onExploreCategory: (cat: CategoryFilter) => void;
  onVisitStore: () => void;
}

export function HeroSection({ onExploreCategory, onVisitStore }: HeroSectionProps) {
  return (
    <section className="relative bg-[#F2ECE4] border-b border-[#E3D9CD]">
      <div className="max-w-[1320px] mx-auto grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Left Editorial Copy */}
        <div className="lg:col-span-5 px-6 sm:px-10 lg:px-12 py-12 lg:py-20 flex flex-col justify-between gap-10">
          <div className="space-y-6">
            <div className="flex items-center gap-2 text-xs tracking-[0.14em] uppercase text-[#7A665A]">
              <span>Dhaka Flagship</span>
              <span aria-hidden="true">·</span>
              <span>Rayerbag Atelier</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl xl:text-[58px] font-semibold leading-[1.05] text-[#261C17] text-balance">
              Light woven into every silhouette.
            </h1>

            <p className="text-[15px] sm:text-base leading-relaxed text-[#5B4D45] max-w-md">
              From handloom Dhakai Jamdani sarees and embroidered three-piece suits to contemporary linen co-ords and modest couture—crafted for women across Bangladesh.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => {
                  onExploreCategory('Three-piece collections');
                  document.getElementById('collections-section')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2.5 px-6 py-3 bg-[#261C17] text-[#FAF7F2] text-sm font-medium hover:bg-[#3B2C24] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Shop New Edit</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  onExploreCategory('New arrivals');
                  document.getElementById('collections-section')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2 px-5 py-3 border border-[#C9B9A6] text-[#261C17] text-sm font-medium hover:bg-[#EAE1D5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>New Arrivals</span>
              </button>
            </div>
          </div>

          {/* Grounded Physical Boutique Anchor */}
          <div className="pt-6 border-t border-[#DDD3C6] flex items-center justify-between gap-4 text-xs text-[#6D5D54]">
            <button
              type="button"
              onClick={onVisitStore}
              className="inline-flex items-center gap-2 text-left hover:text-[#261C17] transition-colors cursor-pointer"
            >
              <MapPin className="w-4 h-4 text-[#B99156] shrink-0" />
              <span>House 14, Road 3, Rayerbag, Dhaka · Open Daily till 9:30 PM</span>
            </button>
          </div>
        </div>

        {/* Right 16:9 / Full-Height Campaign Visual */}
        <div className="lg:col-span-7 relative min-h-[340px] sm:min-h-[440px] lg:min-h-[560px] bg-[#E6DDD2] overflow-hidden">
          <img
            src={STUDIO_IMAGE_ASSETS.hero}
            alt="Nooréa Dhaka editorial model wearing ivory and champagne embroidered silk three-piece"
            referrerPolicy="no-referrer"
            className="w-full h-full lg:absolute lg:inset-0 object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#261C17]/55 via-transparent to-transparent pointer-events-none" />
          <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between text-[#FAF7F2]">
            <div>
              <p className="text-[11px] tracking-[0.14em] uppercase text-[#E8CFCB]">
                Winter Heritage Collection
              </p>
              <p className="font-display text-2xl sm:text-3xl font-medium">
                Ivory &amp; Champagne Muslin Edit
              </p>
            </div>
            <span className="hidden sm:inline-block text-xs tracking-wide border-b border-[#FAF7F2]/60 pb-0.5 tabular-nums">
              Starting ৳950
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
