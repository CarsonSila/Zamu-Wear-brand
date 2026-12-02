'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Heart, ChevronLeft, ChevronRight } from 'lucide-react';
import { Product } from '@/lib/types';
import { useZamuStore } from '@/lib/store';
import { formatPrice, cn } from '@/lib/utils';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { toggleWishlist, isInWishlist, currency } = useZamuStore();
  const [imageIndex, setImageIndex] = useState(0);
  const [activeColor, setActiveColor] = useState(0);

  const isWishlisted = isInWishlist(product.id);
  const isOutOfStock = !product.in_stock || product.stock_count <= 0;
  const isLowStock = product.in_stock && product.stock_count > 0 && product.stock_count <= 5;
  const totalImages = product.images.length;

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  const handlePrevImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setImageIndex((prev) => (prev - 1 + totalImages) % totalImages);
  };

  const handleNextImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setImageIndex((prev) => (prev + 1) % totalImages);
  };

  return (
    <Link
      href={`/shop/${product.slug}`}
      className="group bg-zamu-green-900/30 rounded-2xl overflow-hidden border border-zamu-gold-800/25 hover:border-zamu-gold-500/50 transition-all duration-300 flex flex-col"
    >
      {/* IMAGE CONTAINER WITH INTERACTIVE GALLERY CONTROLS */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-black/50">
        <Image
          src={product.images[imageIndex] || product.images[0]}
          alt={product.name}
          fill
          className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
        />

        {/* Single Minimal Stock Indicator */}
        <div className="absolute top-3 left-3 z-10">
          {isOutOfStock ? (
            <span className="bg-black/75 text-rose-300 text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full backdrop-blur-sm">
              Out of Stock
            </span>
          ) : isLowStock ? (
            <span className="bg-black/75 text-zamu-gold-300 text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full backdrop-blur-sm">
              {product.stock_count} Left
            </span>
          ) : (
            <span className="bg-black/60 text-rose-100 text-[10px] font-medium uppercase tracking-wider px-2.5 py-1 rounded-full backdrop-blur-sm">
              In Stock
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={handleWishlist}
          className={cn(
            'absolute top-3 right-3 p-2 rounded-full backdrop-blur-sm transition-colors z-10',
            isWishlisted
              ? 'bg-rose-600 text-white'
              : 'bg-black/40 text-white/80 hover:text-white hover:bg-black/65'
          )}
          aria-label="Wishlist"
        >
          <Heart className={cn('w-3.5 h-3.5', isWishlisted && 'fill-current')} />
        </button>

        {/* Interactive Photo Switcher Arrows & Dots */}
        {totalImages > 1 && (
          <>
            <button
              onClick={handlePrevImage}
              aria-label="Previous photo"
              className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/55 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/80 z-10"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleNextImage}
              aria-label="Next photo"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/55 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/80 z-10"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-10 bg-black/40 px-2 py-1 rounded-full backdrop-blur-sm">
              {product.images.map((_, idx) => (
                <button
                  key={idx}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setImageIndex(idx);
                  }}
                  aria-label={`View photo ${idx + 1}`}
                  className={cn(
                    'h-1.5 rounded-full transition-all',
                    imageIndex === idx ? 'w-4 bg-zamu-gold-400' : 'w-1.5 bg-white/50 hover:bg-white/80'
                  )}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* CLEAN CARD BODY */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-2.5">
        <div>
          <h3 className="font-serif text-sm sm:text-base font-medium text-white group-hover:text-zamu-gold-300 transition-colors line-clamp-1">
            {product.name}
          </h3>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-sm font-semibold text-zamu-gold-400">
              {formatPrice(product.price, currency)}
            </span>
            {product.original_price && product.original_price > product.price && (
              <span className="text-xs text-rose-300/50 line-through">
                {formatPrice(product.original_price, currency)}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-zamu-gold-900/30">
          {/* Interactive Color Swatches */}
          <div className="flex items-center gap-1.5">
            {product.colors.slice(0, 4).map((c, idx) => (
              <button
                key={c.name}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setActiveColor(idx);
                  if (totalImages > 1) {
                    setImageIndex(idx % totalImages);
                  }
                }}
                title={c.name}
                className={cn(
                  'w-3 h-3 rounded-full border transition-transform',
                  activeColor === idx ? 'border-zamu-gold-400 scale-125' : 'border-white/30'
                )}
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>

          <span className="text-[11px] uppercase tracking-wider text-zamu-gold-300/90 group-hover:text-zamu-gold-200 font-medium">
            {isOutOfStock ? 'Tailor Custom →' : 'Select Size →'}
          </span>
        </div>
      </div>
    </Link>
  );
}
