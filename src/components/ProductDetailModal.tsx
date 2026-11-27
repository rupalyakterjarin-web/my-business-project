import {
  Check,
  Heart,
  MessageCircle,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { STORE_INFO } from '../data/seedCatalog.ts';
import { storeApi } from '../services/api.ts';
import type { Product } from '../types/store.ts';

interface ProductDetailModalProps {
  product: Product;
  isWished: boolean;
  onClose: () => void;
  onAddToCart: (product: Product, size: string, color: string, quantity: number) => void;
  onToggleWishlist: (productId: string) => void;
  onProductUpdated: (product: Product) => void;
  defaultAuthorName?: string;
}

export function ProductDetailModal({
  product,
  isWished,
  onClose,
  onAddToCart,
  onToggleWishlist,
  onProductUpdated,
  defaultAuthorName,
}: ProductDetailModalProps) {
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || 'Free Size');
  const [selectedColor, setSelectedColor] = useState(
    product.colors[0]?.name || 'Warm Ivory'
  );
  const [quantity, setQuantity] = useState(1);
  const [showSizeGuide, setShowSizeGuide] = useState(false);

  // Review state
  const [reviewAuthor, setReviewAuthor] = useState(defaultAuthorName || '');
  const [reviewCity, setReviewCity] = useState('Dhaka');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewMessage, setReviewMessage] = useState('');

  const handleWhatsAppOrder = () => {
    const text = `Assalamu Alaikum Nooréa Dhaka! I would like to order:\n• ${product.name} (${product.sku})\n• Size: ${selectedSize}\n• Color: ${selectedColor}\n• Qty: ${quantity}\n• Price: ৳${(product.price * quantity).toLocaleString()}`;
    window.open(
      `https://wa.me/${STORE_INFO.whatsappNumber}?text=${encodeURIComponent(text)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewAuthor.trim() || !reviewComment.trim()) return;
    setSubmittingReview(true);
    setReviewMessage('');
    try {
      const { product: updated } = await storeApi.submitReview(product.id, {
        author: reviewAuthor.trim(),
        city: reviewCity.trim() || 'Dhaka',
        rating: reviewRating,
        comment: reviewComment.trim(),
      });
      onProductUpdated(updated);
      setReviewComment('');
      setReviewMessage('Thank you! Your verified review has been published.');
    } catch (err) {
      setReviewMessage(err instanceof Error ? err.message : 'Unable to post review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#261C17]/60 backdrop-blur-xs overflow-y-auto p-3 sm:p-6 flex items-start justify-center">
      <div className="bg-[#FAF7F2] border border-[#DDD3C6] w-full max-w-[1080px] my-4 shadow-2xl overflow-hidden">
        {/* Top Close Strip */}
        <div className="px-6 py-4 border-b border-[#E3D9CD] flex items-center justify-between text-xs text-[#6D5D54]">
          <div className="flex items-center gap-2 truncate">
            <span>{product.category}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">SKU {product.sku}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product detail"
            className="p-1.5 text-[#261C17] hover:bg-[#F2ECE4] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Main Split Layout: Gallery Left, Contiguous Purchase Module Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Gallery */}
          <div className="lg:col-span-6 p-6 bg-[#F2ECE4] border-b lg:border-b-0 lg:border-r border-[#E3D9CD] space-y-4">
            <div className="aspect-[4/3] bg-[#E6DDD2] overflow-hidden">
              <img
                src={product.images[selectedImageIdx] || product.images[0]}
                alt={`${product.name} view ${selectedImageIdx + 1}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="grid grid-cols-4 gap-3">
              {product.images.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`aspect-[4/3] overflow-hidden border transition-all cursor-pointer ${
                    selectedImageIdx === idx
                      ? 'border-[#261C17] opacity-100'
                      : 'border-transparent opacity-65 hover:opacity-100'
                  }`}
                >
                  <img
                    src={imgUrl}
                    alt={`${product.name} thumbnail ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Purchase Module */}
          <div className="lg:col-span-6 p-6 sm:p-8 space-y-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-[#6D5D54]">
                <span className="inline-flex items-center gap-1 text-[#261C17] font-medium tabular-nums">
                  <Star className="w-3.5 h-3.5 fill-[#B99156] text-[#B99156]" />
                  {product.rating.toFixed(1)}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{product.reviewCount} reviews</span>
                {product.collections.length > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{product.collections[0]}</span>
                  </>
                )}
              </div>

              <h2 className="font-display text-3xl font-semibold text-[#261C17]">
                {product.name}
              </h2>

              <div className="flex items-baseline gap-3 pt-1 tabular-nums">
                <span className="text-2xl font-semibold text-[#261C17]">
                  ৳{product.price.toLocaleString()}
                </span>
                {product.originalPrice > product.price && (
                  <>
                    <span className="text-base text-[#8A7366] line-through">
                      ৳{product.originalPrice.toLocaleString()}
                    </span>
                    <span className="text-xs font-semibold text-[#9A743E]">
                      Save {product.discountPercent}%
                    </span>
                  </>
                )}
              </div>
            </div>

            <p className="text-sm leading-relaxed text-[#5B4D45]">{product.description}</p>

            {/* Color Selection */}
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#6D5D54]">
                Color: <span className="text-[#261C17]">{selectedColor}</span>
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedColor(c.name)}
                    className={`flex items-center gap-2 px-3 py-1.5 border text-xs cursor-pointer transition-colors ${
                      selectedColor === c.name
                        ? 'border-[#261C17] bg-[#F2ECE4] text-[#261C17] font-medium'
                        : 'border-[#DDD3C6] text-[#5B4D45] hover:border-[#8A7366]'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 border border-[#C9B9A6]"
                      style={{ backgroundColor: c.hex }}
                    />
                    <span>{c.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Size Selection */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#6D5D54]">
                  Select Size
                </p>
                <button
                  type="button"
                  onClick={() => setShowSizeGuide((prev) => !prev)}
                  className="inline-flex items-center gap-1 text-xs text-[#261C17] underline underline-offset-4 cursor-pointer"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  <span>{showSizeGuide ? 'Hide Size Guide' : 'BD Size Guide'}</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {product.sizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`min-w-[46px] px-3.5 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                      selectedSize === sz
                        ? 'bg-[#261C17] text-[#FAF7F2] border-[#261C17]'
                        : 'bg-[#FAF7F2] text-[#261C17] border-[#DDD3C6] hover:border-[#261C17]'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>

              {showSizeGuide && (
                <div className="bg-[#F2ECE4] border border-[#DDD3C6] p-3 text-xs text-[#5B4D45] tabular-nums">
                  <p className="font-semibold text-[#261C17] mb-1.5">
                    Nooréa Women’s Chest Measurements (Inches)
                  </p>
                  <p>XS: 34" · S: 36" · M: 38" · L: 40" · XL: 42" · Free Size: Unstitched / Draped</p>
                </div>
              )}
            </div>

            {/* Quantity & Primary Actions */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center gap-3">
                <div className="flex items-center border border-[#DDD3C6] bg-[#FAF7F2]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="px-3 py-2.5 text-sm font-medium text-[#261C17] hover:bg-[#F2ECE4] cursor-pointer"
                  >
                    -
                  </button>
                  <span className="px-3.5 py-2.5 text-sm font-medium tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))}
                    className="px-3 py-2.5 text-sm font-medium text-[#261C17] hover:bg-[#F2ECE4] cursor-pointer"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  disabled={product.stock === 0}
                  onClick={() => {
                    onAddToCart(product, selectedSize, selectedColor, quantity);
                    onClose();
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-6 bg-[#261C17] text-[#FAF7F2] text-sm font-medium hover:bg-[#3B2C24] disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{product.stock > 0 ? 'Add to Bag' : 'Out of Stock'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleWishlist(product.id)}
                  aria-label="Toggle wishlist"
                  className="p-3 border border-[#DDD3C6] text-[#261C17] hover:bg-[#F2ECE4] transition-colors cursor-pointer"
                >
                  <Heart
                    className={`w-4 h-4 ${isWished ? 'fill-[#B99156] text-[#B99156]' : ''}`}
                  />
                </button>
              </div>

              <button
                type="button"
                onClick={handleWhatsAppOrder}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-5 border border-[#C9B9A6] bg-[#F2ECE4] text-[#261C17] text-xs font-semibold hover:bg-[#EAE1D5] transition-colors cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 text-[#9A743E]" />
                <span>Order Instantly via WhatsApp Concierge</span>
              </button>
            </div>

            {/* Fabric & Delivery Guarantees */}
            <div className="pt-4 border-t border-[#E3D9CD] space-y-2.5 text-xs text-[#5B4D45]">
              <div className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#B99156] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#261C17]">Fabric &amp; Care:</strong> {product.fabric}. {product.care}
                </span>
              </div>
              <div className="flex items-start gap-2">
                <Truck className="w-4 h-4 text-[#B99156] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#261C17]">Delivery:</strong> 24–48h in Dhaka (৳80, Free over ৳3,500) · Nationwide 3–5 days (৳140) · Free Rayerbag Pickup.
                </span>
              </div>
              <div className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-[#B99156] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#261C17]">7-Day Exchange:</strong> Unworn pieces with tags can be exchanged at Rayerbag or via courier.
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Customer Reviews Section */}
        <div className="border-t border-[#E3D9CD] bg-[#F6F1EA] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-4">
            <h3 className="font-display text-2xl font-semibold text-[#261C17]">
              Customer Reviews ({product.reviews.length})
            </h3>
            {product.reviews.length === 0 ? (
              <p className="text-sm text-[#6D5D54]">
                No written reviews yet. Share your experience with this silhouette.
              </p>
            ) : (
              <div className="space-y-4">
                {product.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="bg-[#FAF7F2] border border-[#E3D9CD] p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#261C17]">
                        {rev.author} · <span className="font-normal text-[#6D5D54]">{rev.city}</span>
                      </span>
                      <span className="text-[#7A665A] tabular-nums">{rev.date}</span>
                    </div>
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star
                          key={i}
                          className="w-3.5 h-3.5 fill-[#B99156] text-[#B99156]"
                        />
                      ))}
                    </div>
                    <p className="text-sm text-[#4A3D36] leading-relaxed">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Write a Review */}
          <form
            onSubmit={handleReviewSubmit}
            className="lg:col-span-5 bg-[#FAF7F2] border border-[#E3D9CD] p-5 space-y-3 h-fit"
          >
            <p className="font-display text-xl font-semibold text-[#261C17]">
              Write a Review
            </p>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Your Name"
                value={reviewAuthor}
                onChange={(e) => setReviewAuthor(e.target.value)}
                className="px-3 py-2 bg-[#F2ECE4] border border-[#DDD3C6] text-xs text-[#261C17] focus:outline-none focus:border-[#261C17]"
              />
              <input
                type="text"
                placeholder="Area / City (e.g. Dhaka)"
                value={reviewCity}
                onChange={(e) => setReviewCity(e.target.value)}
                className="px-3 py-2 bg-[#F2ECE4] border border-[#DDD3C6] text-xs text-[#261C17] focus:outline-none focus:border-[#261C17]"
              />
            </div>

            <div className="flex items-center gap-2 text-xs text-[#5B4D45]">
              <span>Rating:</span>
              {[1, 2, 3, 4, 5].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setReviewRating(num)}
                  className="p-0.5 cursor-pointer"
                >
                  <Star
                    className={`w-4 h-4 ${
                      num <= reviewRating
                        ? 'fill-[#B99156] text-[#B99156]'
                        : 'text-[#C9B9A6]'
                    }`}
                  />
                </button>
              ))}
            </div>

            <textarea
              required
              rows={3}
              placeholder="Share fabric feel, fit, and delivery feedback..."
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              className="w-full px-3 py-2 bg-[#F2ECE4] border border-[#DDD3C6] text-xs text-[#261C17] focus:outline-none focus:border-[#261C17]"
            />

            {reviewMessage && (
              <p className="text-xs text-[#261C17] font-medium">{reviewMessage}</p>
            )}

            <button
              type="submit"
              disabled={submittingReview}
              className="w-full py-2.5 bg-[#261C17] text-[#FAF7F2] text-xs font-medium hover:bg-[#3B2C24] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {submittingReview ? 'Publishing...' : 'Submit Review'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
