'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Heart, ShoppingBag, Eye, Check, Sparkles, AlertCircle } from 'lucide-react';
import { Product } from '@/lib/types';
import { useZamuStore } from '@/lib/store';
import { formatPrice, cn } from '@/lib/utils';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart, toggleWishlist, isInWishlist, currency } = useZamuStore();
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes[0] || 'M');
  const [selectedColor, setSelectedColor] = useState(product.colors[0] || { name: 'Standard', hex: '#06231B' });
  const [addedAnimation, setAddedAnimation] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const isWishlisted = isInWishlist(product.id);
  const isOutOfStock = !product.in_stock || product.stock_count <= 0;
  const isLowStock = product.in_stock && product.stock_count > 0 && product.stock_count <= 5;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isOutOfStock) return;

    const res = addToCart(product, selectedSize, selectedColor, 1);
    if (res.success) {
      setAddedAnimation(true);
      setTimeout(() => setAddedAnimation(false), 1500);
    }
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  return (
    <div className="group relative bg-zamu-green-900/40 rounded-2xl overflow-hidden border border-zamu-gold-800/30 hover:border-zamu-gold-500/60 transition-all duration-300 hover:shadow-gold flex flex-col">
      
      {/* IMAGE CONTAINER */}
      <Link href={`/shop/${product.slug}`} className="relative aspect-[3/4] w-full overflow-hidden bg-black/60 block">
        <Image
          src={product.images[currentImageIndex] || product.images[0]}
          alt={product.name}
          fill
          className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-zamu-green-950 via-transparent to-black/30 opacity-60 group-hover:opacity-40 transition-opacity" />

        {/* STATUS BADGES */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          {isOutOfStock ? (
            <span className="bg-rose-950/90 text-rose-300 border border-rose-500/50 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full backdrop-blur-md flex items-center gap-1">
              <AlertCircle className="w-3 h-3" />
              <span>Out of Stock</span>
            </span>
          ) : isLowStock ? (
            <span className="bg-amber-950/90 text-amber-300 border border-amber-500/50 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full backdrop-blur-md flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              <span>Only {product.stock_count} Left</span>
            </span>
          ) : (
            <span className="bg-emerald-950/90 text-emerald-300 border border-emerald-500/50 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full backdrop-blur-md">
              In Stock
            </span>
          )}

          {product.is_bestseller && (
            <span className="bg-zamu-gold-900/90 text-zamu-gold-300 border border-zamu-gold-500/50 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full backdrop-blur-md">
              ★ Bestseller
            </span>
          )}
        </div>

        {/* WISHLIST BUTTON */}
        <button
          onClick={handleWishlist}
          className={cn(
            'absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-all duration-200 z-10',
            isWishlisted
              ? 'bg-rose-600 text-white'
              : 'bg-black/50 text-white/80 hover:text-white hover:bg-black/70'
          )}
          aria-label="Wishlist"
        >
          <Heart className={cn('w-4 h-4', isWishlisted && 'fill-current')} />
        </button>

        {/* SECONDARY THUMBNAILS ON HOVER */}
        {product.images.length > 1 && (
          <div className="absolute bottom-3 left-3 flex gap-1 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
            {product.images.slice(0, 3).map((img, idx) => (
              <button
                key={idx}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setCurrentImageIndex(idx);
                }}
                className={cn(
                  'w-6 h-6 rounded-md overflow-hidden border transition-all',
                  currentImageIndex === idx ? 'border-zamu-gold-400 scale-110' : 'border-white/30 opacity-70'
                )}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </Link>

      {/* CARD BODY */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          {/* Category & Gender */}
          <div className="flex items-center justify-between text-[11px] text-zamu-gold-400/90 uppercase tracking-widest mb-1 font-medium">
            <span>{product.gender}&apos;s {product.category}</span>
            {product.materials && (
              <span className="text-emerald-300/60 truncate max-w-[120px] text-[10px]">
                {product.materials.split(',')[0]}
              </span>
            )}
          </div>

          {/* Title */}
          <Link href={`/shop/${product.slug}`} className="block group-hover:text-zamu-gold-300 transition-colors">
            <h3 className="font-serif text-sm sm:text-base font-semibold text-white line-clamp-1">
              {product.name}
            </h3>
          </Link>

          {/* Pricing */}
          <div className="flex items-baseline gap-2 mt-1.5">
            <span className="text-sm sm:text-base font-bold text-zamu-gold-400">
              {formatPrice(product.price, currency)}
            </span>
            {product.original_price && product.original_price > product.price && (
              <span className="text-xs text-emerald-400/50 line-through">
                {formatPrice(product.original_price, currency)}
              </span>
            )}
          </div>
        </div>

        {/* VARIANT SELECTORS (SIZE & COLOR) */}
        <div className="space-y-2 pt-2 border-t border-zamu-gold-900/40">
          
          {/* Colors */}
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] text-emerald-400/70 uppercase tracking-wider">Color:</span>
            <div className="flex items-center gap-1">
              {product.colors.map((c) => (
                <button
                  key={c.name}
                  onClick={() => setSelectedColor(c)}
                  title={c.name}
                  className={cn(
                    'w-3.5 h-3.5 rounded-full border transition-all',
                    selectedColor.name === c.name
                      ? 'ring-2 ring-zamu-gold-400 scale-110 border-white'
                      : 'border-white/30 hover:scale-105'
                  )}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          </div>

          {/* Sizes */}
          <div className="flex items-center gap-1 flex-wrap">
            <span className="text-[10px] text-emerald-400/70 uppercase tracking-wider mr-1">Size:</span>
            {product.sizes.slice(0, 5).map((s) => (
              <button
                key={s}
                onClick={() => setSelectedSize(s)}
                className={cn(
                  'text-[10px] px-2 py-0.5 rounded transition-all font-medium',
                  selectedSize === s
                    ? 'bg-zamu-gold-500 text-zamu-green-950 font-bold shadow-sm'
                    : 'bg-zamu-green-950 text-emerald-200 hover:bg-zamu-green-800 border border-zamu-gold-800/30'
                )}
              >
                {s}
              </button>
            ))}
          </div>

        </div>

        {/* QUICK ADD ACTION */}
        <div className="pt-2">
          {isOutOfStock ? (
            <Link
              href={`/custom-tailoring?garment=${encodeURIComponent(product.name)}`}
              className="w-full py-2 px-3 bg-zamu-green-950 border border-zamu-gold-500/40 text-zamu-gold-300 hover:bg-zamu-green-800 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors"
            >
              <span>Request Bespoke Tailoring</span>
            </Link>
          ) : (
            <button
              onClick={handleQuickAdd}
              className={cn(
                'w-full py-2.5 px-4 text-xs font-bold uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-2 shadow-sm',
                addedAnimation
                  ? 'bg-emerald-600 text-white'
                  : 'bg-gold-gradient text-zamu-green-950 hover:brightness-110 active:scale-[0.98]'
              )}
            >
              {addedAnimation ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Added to Bag</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4 text-zamu-green-950" />
                  <span>Add to Bag</span>
                </>
              )}
            </button>
          )}
        </div>

      </div>
    </div>
  );
}
