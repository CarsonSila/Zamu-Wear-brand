'use client';

import React, { useState, useEffect, use } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  ShoppingBag, 
  Heart, 
  Scissors, 
  Truck, 
  ShieldCheck, 
  Sparkles, 
  Ruler, 
  Plus, 
  Minus, 
  Check, 
  Star, 
  AlertCircle, 
  Crown,
  ChevronLeft,
  MessageSquare,
  Share2
} from 'lucide-react';
import { Product, ProductColor, Review } from '@/lib/types';
import { dataService } from '@/lib/supabaseClient';
import { useZamuStore } from '@/lib/store';
import { formatPrice, cn, formatDate } from '@/lib/utils';
import { SizeGuideModal } from '@/components/size-guide-modal';

interface ProductDetailPageProps {
  params: Promise<{ slug: string }>;
}

export default function ProductDetailPage({ params }: ProductDetailPageProps) {
  const router = useRouter();
  const resolvedParams = use(params);
  const slug = resolvedParams.slug;

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<ProductColor | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [addedAnimation, setAddedAnimation] = useState(false);
  const [reviews, setReviews] = useState<Review[]>([]);

  // Review Form
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [newCustomerName, setNewCustomerName] = useState('');
  const [newCustomerCity, setNewCustomerCity] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);

  const { addToCart, toggleWishlist, isInWishlist, currency, setIsCartOpen } = useZamuStore();

  useEffect(() => {
    async function load() {
      try {
        const prod = await dataService.getProductBySlug(slug);
        if (prod) {
          setProduct(prod);
          setSelectedSize(prod.sizes[0] || 'M');
          setSelectedColor(prod.colors[0] || { name: 'Standard', hex: '#06231B' });

          const allReviews = await dataService.getReviews();
          const prodReviews = allReviews.filter((r) => r.product_id === prod.id || r.product_name === prod.name);
          setReviews(prodReviews);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();

    const handleUpdate = () => load();
    window.addEventListener('zamu_storage_updated', handleUpdate);
    return () => window.removeEventListener('zamu_storage_updated', handleUpdate);
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-zamu-gold-400" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-2xl mx-auto py-24 px-4 text-center space-y-4">
        <h2 className="font-serif text-2xl font-bold text-white">Garment Not Found</h2>
        <p className="text-xs text-emerald-300">
          The requested luxury piece is no longer available in the active catalog.
        </p>
        <Link
          href="/shop"
          className="inline-block px-6 py-2.5 bg-gold-gradient text-zamu-green-950 font-bold text-xs uppercase tracking-wider rounded-xl shadow-gold"
        >
          Return to Catalog
        </Link>
      </div>
    );
  }

  const isWishlisted = isInWishlist(product.id);
  const isOutOfStock = !product.in_stock || product.stock_count <= 0;
  const isLowStock = product.in_stock && product.stock_count > 0 && product.stock_count <= 5;
  const totalPrice = product.price * quantity;

  const handleAddToCart = () => {
    if (isOutOfStock || !selectedColor) return;
    const res = addToCart(product, selectedSize, selectedColor, quantity);
    if (res.success) {
      setAddedAnimation(true);
      setTimeout(() => setAddedAnimation(false), 2000);
    } else {
      alert(res.message);
    }
  };

  const handleBuyNow = () => {
    if (isOutOfStock || !selectedColor) return;
    const res = addToCart(product, selectedSize, selectedColor, quantity);
    if (res.success) {
      router.push('/checkout');
    } else {
      alert(res.message);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustomerName.trim() || !newComment.trim()) return;

    setSubmittingReview(true);
    try {
      await dataService.createReview({
        product_id: product.id,
        product_name: product.name,
        customer_name: newCustomerName.trim(),
        customer_city: newCustomerCity.trim() || 'Nairobi, Kenya',
        rating: newRating,
        comment: newComment.trim(),
        verified_purchase: true,
      });

      setNewComment('');
      setNewCustomerName('');
      setNewCustomerCity('');
      setReviewSuccess(true);
      setTimeout(() => setReviewSuccess(false), 4000);
    } catch (err) {
      console.error('Failed to submit review', err);
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      
      {/* Back link */}
      <div className="flex items-center justify-between text-xs text-emerald-300/80">
        <Link href="/shop" className="hover:text-zamu-gold-400 flex items-center gap-1">
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Collections</span>
        </Link>
        <span className="uppercase tracking-widest text-[11px] text-zamu-gold-400">
          {product.gender}&apos;s {product.category}
        </span>
      </div>

      {/* MAIN PDP GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        
        {/* LEFT: IMAGE GALLERY (7 COLS) */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* Main Hero Image */}
          <div className="relative aspect-[3/4] sm:aspect-[4/5] w-full rounded-3xl overflow-hidden bg-black/50 border border-zamu-gold-800/40 shadow-2xl">
            <Image
              src={product.images[selectedImageIndex] || product.images[0]}
              alt={product.name}
              fill
              priority
              className="object-cover object-top"
              sizes="(max-width: 1024px) 100vw, 60vw"
            />

            {/* Badges */}
            <div className="absolute top-4 left-4 flex flex-col gap-2 z-10">
              {isOutOfStock ? (
                <span className="bg-rose-950/90 text-rose-300 border border-rose-500/50 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full backdrop-blur-md flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>Out of Stock</span>
                </span>
              ) : isLowStock ? (
                <span className="bg-amber-950/90 text-amber-300 border border-amber-500/50 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full backdrop-blur-md flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Only {product.stock_count} Pieces Remaining</span>
                </span>
              ) : (
                <span className="bg-emerald-950/90 text-emerald-300 border border-emerald-500/50 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full backdrop-blur-md">
                  In Stock ({product.stock_count} units available)
                </span>
              )}
            </div>

            {/* Wishlist button */}
            <button
              onClick={() => toggleWishlist(product.id)}
              className={cn(
                'absolute top-4 right-4 p-3 rounded-full backdrop-blur-md transition-all shadow-lg z-10',
                isWishlisted
                  ? 'bg-rose-600 text-white'
                  : 'bg-black/60 text-white hover:bg-black/80'
              )}
              aria-label="Toggle Wishlist"
            >
              <Heart className={cn('w-5 h-5', isWishlisted && 'fill-current')} />
            </button>
          </div>

          {/* Thumbnail Gallery */}
          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImageIndex(idx)}
                  className={cn(
                    'relative w-20 h-24 rounded-xl overflow-hidden shrink-0 border-2 transition-all',
                    selectedImageIndex === idx
                      ? 'border-zamu-gold-400 scale-105 shadow-gold'
                      : 'border-zamu-gold-800/30 opacity-70 hover:opacity-100'
                  )}
                >
                  <Image src={img} alt="" fill className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT: PRODUCT INFO, SELECTION BARS, PRICING & CART (5 COLS) */}
        <div className="lg:col-span-5 space-y-6">
          
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs uppercase tracking-[0.2em] text-zamu-gold-400 font-semibold bg-zamu-gold-500/10 px-2.5 py-0.5 rounded-full border border-zamu-gold-500/30">
                {product.gender}&apos;s Haute Couture
              </span>
              {product.is_bestseller && (
                <span className="text-xs uppercase tracking-wider text-amber-300 font-bold">
                  ★ Bestseller
                </span>
              )}
            </div>

            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-white leading-tight">
              {product.name}
            </h1>

            {product.tagline && (
              <p className="text-xs sm:text-sm text-emerald-200/80 italic mt-1 font-serif">
                &ldquo;{product.tagline}&rdquo;
              </p>
            )}

            {/* Price section with live quantity recalculation */}
            <div className="mt-4 p-4 rounded-2xl bg-zamu-green-950 border border-zamu-gold-800/40 flex items-baseline justify-between">
              <div>
                <span className="text-[10px] text-emerald-400/80 uppercase block tracking-wider">Unit Price</span>
                <div className="flex items-baseline gap-2">
                  <span className="font-serif text-2xl font-bold text-zamu-gold-400">
                    {formatPrice(product.price, currency)}
                  </span>
                  {product.original_price && product.original_price > product.price && (
                    <span className="text-sm text-emerald-500/60 line-through">
                      {formatPrice(product.original_price, currency)}
                    </span>
                  )}
                </div>
              </div>

              {quantity > 1 && (
                <div className="text-right">
                  <span className="text-[10px] text-emerald-400/80 uppercase block tracking-wider">
                    Total for {quantity} items
                  </span>
                  <span className="font-serif text-xl font-bold text-zamu-gold-300">
                    {formatPrice(totalPrice, currency)}
                  </span>
                </div>
              )}
            </div>
          </div>

          <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed">
            {product.description}
          </p>

          {/* 1. COLOR PICKER BAR */}
          <div className="space-y-2 pt-2 border-t border-zamu-gold-900/50">
            <div className="flex justify-between items-center text-xs">
              <span className="text-emerald-200 font-medium">
                Select Color: <strong className="text-zamu-gold-300">{selectedColor?.name}</strong>
              </span>
            </div>

            <div className="flex items-center gap-3">
              {product.colors.map((color) => (
                <button
                  key={color.name}
                  onClick={() => setSelectedColor(color)}
                  className={cn(
                    'flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-medium transition-all',
                    selectedColor?.name === color.name
                      ? 'bg-zamu-green-900 border-zamu-gold-400 shadow-gold text-white'
                      : 'bg-zamu-green-950/80 border-zamu-gold-900/40 text-emerald-300/80 hover:border-zamu-gold-600'
                  )}
                >
                  <span
                    className="w-4 h-4 rounded-full border border-white/40 shadow-sm"
                    style={{ backgroundColor: color.hex }}
                  />
                  <span>{color.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 2. SIZE PICKER BAR */}
          <div className="space-y-2 pt-2 border-t border-zamu-gold-900/50">
            <div className="flex justify-between items-center text-xs">
              <span className="text-emerald-200 font-medium">
                Select Size: <strong className="text-zamu-gold-300">{selectedSize}</strong>
              </span>

              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="text-zamu-gold-400 hover:text-zamu-gold-200 flex items-center gap-1 text-[11px] underline"
              >
                <Ruler className="w-3.5 h-3.5" />
                <span>Atelier Size Guide</span>
              </button>
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className={cn(
                    'py-2.5 px-2 rounded-xl text-xs font-bold transition-all border text-center',
                    selectedSize === size
                      ? 'bg-gold-gradient text-zamu-green-950 border-zamu-gold-400 shadow-gold'
                      : 'bg-zamu-green-950 text-emerald-200 border-zamu-gold-800/40 hover:bg-zamu-green-900'
                  )}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* 3. QUANTITY STEPPER BAR & LIVE PRICE UPDATE */}
          {!isOutOfStock && (
            <div className="flex items-center justify-between p-3 rounded-2xl bg-zamu-green-950 border border-zamu-gold-800/40">
              <span className="text-xs text-emerald-200 font-medium">Quantity</span>
              
              <div className="flex items-center gap-3">
                <div className="flex items-center border border-zamu-gold-700/50 rounded-xl bg-zamu-green-900 overflow-hidden">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    className="p-2 text-emerald-300 hover:text-white disabled:opacity-30"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-3 font-bold text-white text-sm min-w-[32px] text-center">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity((q) => Math.min(product.stock_count, q + 1))}
                    disabled={quantity >= product.stock_count}
                    className="p-2 text-emerald-300 hover:text-white disabled:opacity-30"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-emerald-400 block uppercase">Subtotal</span>
                  <span className="text-sm font-bold text-zamu-gold-400">
                    {formatPrice(totalPrice, currency)}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* 4. CALL TO ACTION BUTTONS */}
          <div className="space-y-3 pt-2">
            {isOutOfStock ? (
              <div className="space-y-3">
                <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-500/40 text-xs text-rose-200 space-y-1">
                  <p className="font-bold">This ready-to-wear piece is currently sold out.</p>
                  <p className="text-[11px] text-rose-300/80">
                    You can request our master atelier to custom-tailor this exact garment to your measurements!
                  </p>
                </div>
                <Link
                  href={`/custom-tailoring?garment=${encodeURIComponent(product.name)}`}
                  className="w-full py-4 px-6 bg-gold-gradient text-zamu-green-950 font-bold text-xs sm:text-sm uppercase tracking-widest rounded-2xl shadow-gold hover:brightness-110 transition-all flex items-center justify-center gap-2"
                >
                  <Scissors className="w-4 h-4 text-zamu-green-950" />
                  <span>Request Bespoke Tailoring for this Outfit</span>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  onClick={handleAddToCart}
                  className={cn(
                    'py-4 px-6 rounded-2xl font-bold text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 border shadow-sm',
                    addedAnimation
                      ? 'bg-emerald-600 text-white border-emerald-500'
                      : 'bg-zamu-green-900 border-zamu-gold-500/50 text-zamu-gold-300 hover:bg-zamu-green-800'
                  )}
                >
                  {addedAnimation ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Added to Bag</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4 text-zamu-gold-400" />
                      <span>Add to Bag</span>
                    </>
                  )}
                </button>

                <button
                  onClick={handleBuyNow}
                  className="py-4 px-6 bg-gold-gradient text-zamu-green-950 font-bold text-xs uppercase tracking-widest rounded-2xl shadow-gold hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  <span>Instant Buy Now</span>
                </button>
              </div>
            )}

            {/* Custom Tailoring Alternative Option */}
            <Link
              href={`/custom-tailoring?garment=${encodeURIComponent(product.name)}`}
              className="w-full py-2.5 px-4 rounded-xl bg-zamu-green-950 border border-zamu-gold-700/30 text-emerald-300 hover:text-white text-xs flex items-center justify-center gap-2 transition-colors"
            >
              <Scissors className="w-3.5 h-3.5 text-zamu-gold-400" />
              <span>Want this with custom fabric or measurements? Request Bespoke Studio</span>
            </Link>
          </div>

          {/* 5. ATELIER CRAFTSMANSHIP & CARE ACCORDION */}
          <div className="border-t border-zamu-gold-800/40 pt-4 space-y-3 text-xs">
            {product.materials && (
              <div className="flex items-start gap-2 text-emerald-200">
                <Sparkles className="w-4 h-4 text-zamu-gold-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block font-medium">Materials & Weave</strong>
                  <span>{product.materials}</span>
                </div>
              </div>
            )}

            {product.care_instructions && (
              <div className="flex items-start gap-2 text-emerald-200">
                <ShieldCheck className="w-4 h-4 text-zamu-gold-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block font-medium">Garment Care</strong>
                  <span>{product.care_instructions}</span>
                </div>
              </div>
            )}

            <div className="flex items-start gap-2 text-emerald-200">
              <Truck className="w-4 h-4 text-zamu-gold-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-white block font-medium">Delivery Logistics</strong>
                <span>Doorstep Courier in Nairobi & Bus Sacco parcel delivery countrywide (EasyCoach, 2NK, Guardian).</span>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* REVIEWS & OWNER FEEDBACK SECTION */}
      <section className="pt-12 border-t border-zamu-gold-800/40 space-y-10">
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-xs uppercase tracking-[0.25em] text-zamu-gold-400 font-semibold block mb-1">
              Customer Feedback
            </span>
            <h3 className="font-serif text-2xl font-bold text-white">
              Client Recommendations & Owner Verified Responses
            </h3>
          </div>

          <div className="flex items-center gap-2 bg-zamu-green-950 px-4 py-2 rounded-xl border border-zamu-gold-800/40">
            <div className="flex items-center gap-1 text-zamu-gold-400">
              <Star className="w-4 h-4 fill-zamu-gold-400" />
              <span className="font-bold text-sm text-white">4.9</span>
            </div>
            <span className="text-xs text-emerald-300/70">
              ({reviews.length} Verified Reviews)
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* REVIEWS FEED (7 COLS) */}
          <div className="lg:col-span-7 space-y-4">
            {reviews.length === 0 ? (
              <div className="p-8 rounded-2xl bg-zamu-green-950 border border-zamu-gold-800/30 text-center text-xs text-emerald-300/70">
                Be the first distinguished client to review this piece!
              </div>
            ) : (
              reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="bg-zamu-green-950/80 p-5 rounded-2xl border border-zamu-gold-800/30 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < rev.rating
                              ? 'text-zamu-gold-400 fill-zamu-gold-400'
                              : 'text-emerald-900'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-[10px] text-emerald-400/60">
                      {formatDate(rev.created_at)}
                    </span>
                  </div>

                  <p className="text-xs text-emerald-100/90 leading-relaxed italic">
                    &ldquo;{rev.comment}&rdquo;
                  </p>

                  <div className="flex items-center justify-between text-xs pt-2 border-t border-emerald-900/40">
                    <span className="font-serif font-bold text-white">{rev.customer_name}</span>
                    <span className="text-[10px] text-emerald-400/60">{rev.customer_city}</span>
                  </div>

                  {/* Owner Verified Reply */}
                  {rev.owner_reply && (
                    <div className="mt-2 bg-zamu-green-900/90 p-3 rounded-xl border border-zamu-gold-500/30 text-xs space-y-1">
                      <div className="flex items-center gap-1.5 text-zamu-gold-300 font-bold text-[11px]">
                        <Crown className="w-3 h-3 text-zamu-gold-400" />
                        <span>Zamu Wear Owner Reply</span>
                      </div>
                      <p className="text-emerald-200/90 text-xs italic">
                        {rev.owner_reply}
                      </p>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          {/* WRITE A REVIEW FORM (5 COLS) */}
          <div className="lg:col-span-5 bg-zamu-green-950 p-6 rounded-3xl border border-zamu-gold-600/30 space-y-4">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-zamu-gold-400" />
              <h4 className="font-serif text-base font-bold text-white">
                Leave a Recommendation & Feedback
              </h4>
            </div>

            {reviewSuccess ? (
              <div className="p-4 rounded-xl bg-emerald-950 border border-emerald-500 text-xs text-emerald-200 text-center space-y-1 animate-fadeIn">
                <Check className="w-5 h-5 text-emerald-400 mx-auto" />
                <p className="font-bold">Thank you for your feedback!</p>
                <p className="text-[11px] text-emerald-300/80">
                  Your recommendation has been submitted for Zamu Wear.
                </p>
              </div>
            ) : (
              <form onSubmit={handleReviewSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs text-emerald-200 mb-1">Your Rating</label>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setNewRating(star)}
                        className="p-1 hover:scale-110 transition-transform"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            star <= newRating
                              ? 'text-zamu-gold-400 fill-zamu-gold-400'
                              : 'text-emerald-800'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-emerald-200 mb-1">Your Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Cynthia Mwende"
                    value={newCustomerName}
                    onChange={(e) => setNewCustomerName(e.target.value)}
                    className="w-full bg-zamu-green-900 text-white text-xs px-3 py-2 rounded-xl border border-zamu-gold-800/40 focus:outline-none focus:ring-1 focus:ring-zamu-gold-400"
                  />
                </div>

                <div>
                  <label className="block text-xs text-emerald-200 mb-1">Your City / Location</label>
                  <input
                    type="text"
                    placeholder="e.g. Westlands, Nairobi or Kisumu"
                    value={newCustomerCity}
                    onChange={(e) => setNewCustomerCity(e.target.value)}
                    className="w-full bg-zamu-green-900 text-white text-xs px-3 py-2 rounded-xl border border-zamu-gold-800/40 focus:outline-none focus:ring-1 focus:ring-zamu-gold-400"
                  />
                </div>

                <div>
                  <label className="block text-xs text-emerald-200 mb-1">Your Feedback & Review</label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Tell us about the fabric quality, fitting, and your experience..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    className="w-full bg-zamu-green-900 text-white text-xs px-3 py-2 rounded-xl border border-zamu-gold-800/40 focus:outline-none focus:ring-1 focus:ring-zamu-gold-400"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingReview}
                  className="w-full py-3 px-4 bg-gold-gradient text-zamu-green-950 font-bold text-xs uppercase tracking-wider rounded-xl shadow-gold hover:brightness-110 disabled:opacity-50"
                >
                  {submittingReview ? 'Submitting...' : 'Submit Recommendation'}
                </button>
              </form>
            )}
          </div>

        </div>

      </section>

      {/* Size Guide Modal */}
      <SizeGuideModal
        isOpen={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        gender={product.gender}
      />

    </div>
  );
}
