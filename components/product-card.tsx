'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Heart } from 'lucide-react';
import { Product } from '@/lib/types';
import { useZamuStore } from '@/lib/store';
import { formatPrice, cn } from '@/lib/utils';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { toggleWishlist, isInWishlist, currency } = useZamuStore();

  const isWishlisted = isInWishlist(product.id);
  const isOutOfStock = !product.in_stock || product.stock_count <= 0;
  const isLowStock = product.in_stock && product.stock_count > 0 && product.stock_count <= 5;

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  return (
    <Link
      href={`/shop/${product.slug}`}
      className="group bg-zamu-green-900/30 rounded-2xl overflow-hidden border border-zamu-gold-800/25 hover:border-zamu-gold-500/50 transition-all duration-300 flex flex-col"
    >
      {/* IMAGE CONTAINER */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-black/50">
        <Image
          src={product.images[0]}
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
          {/* Subtle Color Swatches */}
          <div className="flex items-center gap-1.5">
            {product.colors.slice(0, 4).map((c) => (
              <span
                key={c.name}
                title={c.name}
                className="w-3 h-3 rounded-full border border-white/30"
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
