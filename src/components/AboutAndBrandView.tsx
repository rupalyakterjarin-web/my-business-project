import { Sparkles } from 'lucide-react';
import { BRAND_CONCEPTS, STUDIO_IMAGE_ASSETS } from '../data/seedCatalog.ts';

export function AboutAndBrandView() {
  return (
    <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
      {/* Brand Story Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-xs tracking-[0.14em] uppercase text-[#8A7366]">
            About Nooréa Dhaka
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#261C17] text-balance">
            Rooted in Dhaka craftsmanship, tailored for modern women.
          </h1>
          <p className="text-base leading-relaxed text-[#5B4D45]">
            Born in Rayerbag, Dhaka, Nooréa was founded with a quiet ambition: to bring boutique-grade tailoring, authentic Dhakai Jamdani weaving, and effortless contemporary silhouettes into one welcoming wardrobe destination.
          </p>
          <p className="text-base leading-relaxed text-[#5B4D45]">
            Every three-piece suit, linen kurti, festive Pakistani &amp; Indian ensemble, and satin-crepe modest dress is finished with breathable mulmul linings, tested for Bangladesh&apos;s climate, and priced transparently for everyday elegance.
          </p>

          <div className="grid grid-cols-3 gap-6 pt-4 border-t border-[#E3D9CD] tabular-nums">
            <div>
              <p className="font-display text-3xl font-semibold text-[#261C17]">14</p>
              <p className="text-xs text-[#6D5D54] mt-1">Curated Categories</p>
            </div>
            <div>
              <p className="font-display text-3xl font-semibold text-[#261C17]">24–48h</p>
              <p className="text-xs text-[#6D5D54] mt-1">Dhaka Delivery</p>
            </div>
            <div>
              <p className="font-display text-3xl font-semibold text-[#261C17]">7 Days</p>
              <p className="text-xs text-[#6D5D54] mt-1">Easy Exchange</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 aspect-[4/3] bg-[#E6DDD2] overflow-hidden">
          <img
            src={STUDIO_IMAGE_ASSETS.saree}
            alt="Handwoven Dhakai Jamdani saree craftsmanship at Nooréa Dhaka"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Brand Identity Studio: 5 Complete Brand Concepts */}
      <div className="pt-10 border-t border-[#E3D9CD] space-y-8">
        <div className="max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-2 text-xs tracking-[0.14em] uppercase text-[#8A7366]">
            <Sparkles className="w-3.5 h-3.5 text-[#B99156]" />
            <span>Brand Identity Showcase</span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#261C17]">
            5 Signature Brand Names, Logos &amp; Palettes
          </h2>
          <p className="text-sm text-[#5B4D45]">
            Explore our five curated Bangladeshi women&apos;s fashion brand concepts—featuring bespoke monogram directions, slogans, and warm feminine color systems.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {BRAND_CONCEPTS.map((concept, idx) => (
            <div
              key={concept.id}
              className={`p-6 border flex flex-col justify-between gap-5 ${
                concept.selected
                  ? 'bg-[#F2ECE4] border-[#B99156]'
                  : 'bg-[#FAF7F2] border-[#E3D9CD]'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-[#8A7366]">
                  <span className="tabular-nums font-medium">Concept 0{idx + 1}</span>
                  {concept.selected && (
                    <span className="font-semibold text-[#9A743E]">Active Storefront</span>
                  )}
                </div>

                {/* Bespoke Geometric Monogram Mark */}
                <div className="flex items-center gap-3.5 pt-1">
                  <div className="w-11 h-11 border border-[#B99156] flex items-center justify-center font-display text-xl font-semibold text-[#261C17] bg-[#FAF7F2]">
                    {concept.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-display text-2xl font-semibold text-[#261C17]">
                      {concept.name}
                    </h3>
                    <p className="text-xs italic text-[#6D5D54]">“{concept.slogan}”</p>
                  </div>
                </div>

                <p className="text-xs leading-relaxed text-[#5B4D45] pt-1">
                  <strong className="text-[#261C17]">Logo Concept:</strong> {concept.logoConcept}
                </p>
              </div>

              <div className="pt-3 border-t border-[#E3D9CD] space-y-2">
                <p className="text-[11px] uppercase tracking-[0.1em] text-[#8A7366]">
                  Color Palette
                </p>
                <div className="grid grid-cols-5 gap-1.5">
                  {concept.palette.map((swatch) => (
                    <div key={swatch.label} className="space-y-1">
                      <div
                        className="h-7 border border-[#DDD3C6]"
                        style={{ backgroundColor: swatch.hex }}
                        title={`${swatch.label} (${swatch.hex})`}
                      />
                      <p className="text-[10px] text-[#6D5D54] truncate">{swatch.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
