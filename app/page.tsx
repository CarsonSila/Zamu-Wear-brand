'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Scissors } from 'lucide-react';
import { ProductCard } from '@/components/product-card';
import { Product } from '@/lib/types';
import { dataService } from '@/lib/supabaseClient';

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const prodList = await dataService.getProducts();
        setProducts(prodList);
      } catch (e) {
        console.error('Failed to load homepage data', e);
      } finally {
        setLoading(false);
      }
    }
    loadData();

    const handleUpdate = () => loadData();
    window.addEventListener('zamu_storage_updated', handleUpdate);
    return () => window.removeEventListener('zamu_storage_updated', handleUpdate);
  }, []);

  const featuredProducts = products.filter((p) => p.is_featured || p.is_bestseller).slice(0, 4);

  return (
    <div className="space-y-16 pb-20">
      
      {/* 1. CLEAN HERO SECTION */}
      <section className="relative min-h-[68vh] flex items-center justify-center overflow-hidden border-b border-zamu-gold-600/20">
        <div className="absolute inset-0 z-0">
          <Image
            src="https://images.unsplash.com/photo-1594938298603-c8148c4dae35?q=80&w=1920&auto=format&fit=crop"
            alt="Zamu Wear Couture"
            fill
            priority
            className="object-cover object-center opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1A0505] via-[#2D0A0A]/75 to-[#1A0505]/85" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center py-20">
          <h1 className="font-serif text-4xl sm:text-6xl font-bold tracking-tight text-white leading-tight">
            Crafted for <span className="text-transparent bg-clip-text bg-gold-gradient italic">Royalty</span>.
          </h1>

          <p className="mt-4 text-sm sm:text-base text-rose-200/85 max-w-xl mx-auto font-light">
            Ready-to-wear luxury and bespoke custom tailoring for women and men in Nairobi.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/shop"
              className="w-full sm:w-auto px-8 py-3.5 bg-gold-gradient text-zamu-green-950 font-bold text-xs uppercase tracking-widest rounded-full hover:brightness-110 transition-all flex items-center justify-center gap-2"
            >
              <span>Shop Collection</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/custom-tailoring"
              className="w-full sm:w-auto px-8 py-3.5 border border-zamu-gold-500/50 text-zamu-gold-300 hover:bg-zamu-green-900/60 text-xs uppercase tracking-widest rounded-full transition-all flex items-center justify-center gap-2"
            >
              <Scissors className="w-4 h-4" />
              <span>Custom Tailoring</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. FEATURED COLLECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-8">
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white">
            Featured Pieces
          </h2>
          <Link
            href="/shop"
            className="text-xs uppercase tracking-widest text-zamu-gold-400 hover:text-zamu-gold-200 font-semibold flex items-center gap-1"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-pulse">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="aspect-[3/4] bg-zamu-green-900/40 rounded-2xl border border-zamu-gold-800/20" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 3. SHOP BY LINE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link
            href="/shop?gender=women"
            className="group relative h-80 rounded-2xl overflow-hidden border border-zamu-gold-800/30 hover:border-zamu-gold-500/50 transition-all"
          >
            <Image
              src="https://images.unsplash.com/photo-1566174053879-31528523f8ae?q=80&w=1000&auto=format&fit=crop"
              alt="Women's Collection"
              fill
              className="object-cover object-top group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-zamu-green-950 via-zamu-green-950/30 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between">
              <h3 className="font-serif text-2xl font-bold text-white group-hover:text-zamu-gold-300 transition-colors">
                Women
              </h3>
              <span className="text-xs uppercase tracking-widest text-zamu-gold-400">Shop →</span>
            </div>
          </Link>

          <Link
            href="/shop?gender=men"
            className="group relative h-80 rounded-2xl overflow-hidden border border-zamu-gold-800/30 hover:border-zamu-gold-500/50 transition-all"
          >
            <Image
              src="https://images.unsplash.com/photo-1594938298603-c8148c4dae35?q=80&w=1000&auto=format&fit=crop"
              alt="Men's Collection"
              fill
              className="object-cover object-top group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-zamu-green-950 via-zamu-green-950/30 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between">
              <h3 className="font-serif text-2xl font-bold text-white group-hover:text-zamu-gold-300 transition-colors">
                Men
              </h3>
              <span className="text-xs uppercase tracking-widest text-zamu-gold-400">Shop →</span>
            </div>
          </Link>

          <Link
            href="/custom-tailoring"
            className="group relative h-80 rounded-2xl overflow-hidden border border-zamu-gold-500/40 bg-zamu-green-900/50 hover:border-zamu-gold-400 transition-all p-6 flex flex-col justify-between"
          >
            <div className="w-10 h-10 rounded-full border border-zamu-gold-500/40 flex items-center justify-center text-zamu-gold-400">
              <Scissors className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-2xl font-bold text-white group-hover:text-zamu-gold-300 transition-colors">
                Custom Tailoring
              </h3>
              <p className="text-xs text-rose-200/80 mt-1.5">
                Share your design, fabric choice, and measurements for a bespoke fit.
              </p>
              <span className="inline-block mt-4 text-xs uppercase tracking-widest text-zamu-gold-400">
                Start Request →
              </span>
            </div>
          </Link>
        </div>
      </section>

    </div>
  );
}
