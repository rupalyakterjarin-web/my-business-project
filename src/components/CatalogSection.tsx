import { Heart, Search, ShoppingBag, SlidersHorizontal, Star, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { COLLECTION_TAGS, PRODUCT_CATEGORIES } from '../data/seedCatalog.ts';
import type { CategoryFilter, Product } from '../types/store.ts';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating';

interface CatalogSectionProps {
  products: Product[];
  selectedCategory: CategoryFilter;
  onSelectCategory: (cat: CategoryFilter) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
  onOpenProduct: (product: Product) => void;
  onQuickAdd: (product: Product, size: string) => void;
}

const ALL_SIZES = ['All', 'XS', 'S', 'M', 'L', 'XL', 'Free Size'];

export function CatalogSection({
  products,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  wishlistIds,
  onToggleWishlist,
  onOpenProduct,
  onQuickAdd,
}: CatalogSectionProps) {
  const [selectedSize, setSelectedSize] = useState<string>('All');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [quickSizeMap, setQuickSizeMap] = useState<Record<string, string>>({});
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const allFilters: CategoryFilter[] = [
    'All',
    ...COLLECTION_TAGS,
    ...PRODUCT_CATEGORIES,
  ];

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((item) => {
      if (selectedCategory !== 'All') {
        const matchesCat = item.category === selectedCategory;
        const matchesCol = item.collections.includes(selectedCategory as never);
        if (!matchesCat && !matchesCol) return false;
      }
      if (selectedSize !== 'All' && !item.sizes.includes(selectedSize)) {
        return false;
      }
      if (q) {
        const hay = `${item.name} ${item.category} ${item.fabric} ${item.description} ${item.sku}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    } else {
      sorted.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
    }
    return sorted;
  }, [products, selectedCategory, selectedSize, searchQuery, sortBy]);

  return (
    <section id="collections-section" className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
      {/* Section Header + Search & Sort Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#E3D9CD]">
        <div className="space-y-2">
          <p className="text-xs tracking-[0.14em] uppercase text-[#8A7366]">
            Curated Boutique Catalog
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#261C17]">
            {selectedCategory === 'All' ? 'All Women’s Collections' : selectedCategory}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:flex-initial sm:w-64">
            <Search className="w-4 h-4 text-[#8A7366] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="catalog-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search Jamdani, Kurti, Co-ord..."
              className="w-full pl-9 pr-8 py-2 bg-[#F2ECE4] border border-[#DDD3C6] text-sm text-[#261C17] placeholder:text-[#8A7366] focus:outline-none focus:border-[#261C17]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8A7366] hover:text-[#261C17]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 bg-[#F2ECE4] border border-[#DDD3C6] px-3 py-2">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#6D5D54]" />
            <select
              aria-label="Filter by size"
              value={selectedSize}
              onChange={(e) => setSelectedSize(e.target.value)}
              className="bg-transparent text-xs font-medium text-[#261C17] focus:outline-none cursor-pointer"
            >
              {ALL_SIZES.map((sz) => (
                <option key={sz} value={sz}>
                  {sz === 'All' ? 'Size: All' : `Size: ${sz}`}
                </option>
              ))}
            </select>
          </div>

          <select
            aria-label="Sort products"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="bg-[#F2ECE4] border border-[#DDD3C6] px-3 py-2 text-xs font-medium text-[#261C17] focus:outline-none cursor-pointer"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>
      </div>

      {/* Category & Collection Filter Bar (All 14 categories) */}
      <div className="py-5 flex items-center gap-2 overflow-x-auto border-b border-[#E9E0D5]">
        {allFilters.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => onSelectCategory(cat)}
              className={`px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#261C17] text-[#FAF7F2]'
                  : 'bg-[#F2ECE4] text-[#5B4D45] hover:bg-[#E6DDD2] hover:text-[#261C17]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Result Count */}
      <div className="pt-5 pb-6 flex items-center justify-between text-xs text-[#6D5D54]">
        <p className="tabular-nums">
          Showing {filteredProducts.length} {filteredProducts.length === 1 ? 'piece' : 'pieces'}
        </p>
        {(selectedCategory !== 'All' || selectedSize !== 'All' || searchQuery) && (
          <button
            type="button"
            onClick={() => {
              onSelectCategory('All');
              setSelectedSize('All');
              onSearchChange('');
            }}
            className="underline underline-offset-4 text-[#261C17] hover:text-[#B99156] cursor-pointer"
          >
            Reset all filters
          </button>
        )}
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="py-16 text-center bg-[#F2ECE4] border border-[#E3D9CD] space-y-3">
          <p className="font-display text-2xl text-[#261C17]">No matching garments found</p>
          <p className="text-sm text-[#6D5D54]">
            Try clearing your size filter or searching another fabric or category.
          </p>
          <button
            type="button"
            onClick={() => {
              onSelectCategory('All');
              setSelectedSize('All');
              onSearchChange('');
            }}
            className="mt-2 px-5 py-2.5 bg-[#261C17] text-[#FAF7F2] text-xs font-medium cursor-pointer"
          >
            Explore All Collections
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {filteredProducts.map((product) => {
            const isWished = wishlistIds.includes(product.id);
            const activeSize = quickSizeMap[product.id] || product.sizes[0] || 'Free Size';
            const imgFailed = failedImages[product.id];

            return (
              <article
                key={product.id}
                className="group bg-[#F2ECE4] border border-[#E3D9CD] flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                {/* Product Visual */}
                <div className="relative aspect-[4/3] bg-[#EAE1D5] overflow-hidden">
                  {imgFailed ? (
                    <button
                      type="button"
                      onClick={() => onOpenProduct(product)}
                      className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#F2ECE4] to-[#E6DDD2] cursor-pointer"
                    >
                      <span className="font-display text-xl text-[#261C17]">{product.name}</span>
                      <span className="text-xs text-[#6D5D54] mt-1">{product.category}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onOpenProduct(product)}
                      className="w-full h-full block cursor-pointer"
                    >
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [product.id]: true }))
                        }
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </button>
                  )}

                  {/* Minimal single editorial corner label for discount (no badge clutter) */}
                  {product.discountPercent > 0 && (
                    <span className="absolute top-3 left-3 bg-[#261C17] text-[#FAF7F2] px-2.5 py-1 text-[11px] font-medium tracking-wide tabular-nums">
                      -{product.discountPercent}%
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => onToggleWishlist(product.id)}
                    aria-label={isWished ? 'Remove from wishlist' : 'Add to wishlist'}
                    className="absolute top-3 right-3 p-2 bg-[#FAF7F2]/90 text-[#261C17] hover:bg-[#FAF7F2] transition-colors cursor-pointer"
                  >
                    <Heart
                      className={`w-4 h-4 ${isWished ? 'fill-[#B99156] text-[#B99156]' : ''}`}
                    />
                  </button>
                </div>

                {/* Card Metadata & Quick Actions */}
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.08em] text-[#7A665A]">
                      <span className="truncate">{product.category}</span>
                      <span className="inline-flex items-center gap-1 shrink-0 tabular-nums text-[#261C17] font-medium">
                        <Star className="w-3 h-3 fill-[#B99156] text-[#B99156]" />
                        {product.rating.toFixed(1)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenProduct(product)}
                      className="text-left block w-full cursor-pointer"
                    >
                      <h3 className="font-sans text-base font-semibold text-[#261C17] group-hover:text-[#9A743E] transition-colors line-clamp-1">
                        {product.name}
                      </h3>
                    </button>

                    <div className="flex items-baseline gap-2.5 pt-0.5 tabular-nums">
                      <span className="text-[15px] font-semibold text-[#261C17]">
                        ৳{product.price.toLocaleString()}
                      </span>
                      {product.originalPrice > product.price && (
                        <span className="text-xs text-[#8A7366] line-through">
                          ৳{product.originalPrice.toLocaleString()}
                        </span>
                      )}
                      <span className="text-xs text-[#7A665A] ml-auto">
                        {product.stock > 0 ? `${product.stock} in stock` : 'Sold out'}
                      </span>
                    </div>
                  </div>

                  {/* Size selector + Add to Bag */}
                  <div className="pt-3 border-t border-[#E3D9CD] flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1 overflow-x-auto">
                      {product.sizes.map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() =>
                            setQuickSizeMap((prev) => ({ ...prev, [product.id]: sz }))
                          }
                          className={`px-2 py-1 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                            activeSize === sz
                              ? 'bg-[#261C17] text-[#FAF7F2]'
                              : 'bg-[#FAF7F2] text-[#5B4D45] hover:text-[#261C17]'
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      disabled={product.stock === 0}
                      onClick={() => onQuickAdd(product, activeSize)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#261C17] text-[#FAF7F2] text-xs font-medium hover:bg-[#3B2C24] disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>{product.stock > 0 ? 'Add' : 'Sold Out'}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
