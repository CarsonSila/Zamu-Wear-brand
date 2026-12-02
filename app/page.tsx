'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Scissors, Play, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { ProductCard } from '@/components/product-card';
import { Product } from '@/lib/types';
import { dataService } from '@/lib/supabaseClient';

interface MediaItem {
  id: string;
  type: 'video' | 'photo';
  src: string;
  poster?: string;
  title: string;
  subtitle: string;
  href: string;
}

const LOOKBOOK_MEDIA: MediaItem[] = [
  {
    id: 'vid-women',
    type: 'video',
    src: '/videos/womens-couture.mp4',
    poster: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?q=80&w=1000&auto=format&fit=crop',
    title: "Women's Couture Reel",
    subtitle: 'Corseted gowns, silk drapes & power blazers',
    href: '/shop?gender=women',
  },
  {
    id: 'vid-men',
    type: 'video',
    src: '/videos/mens-tailoring.mp4',
    poster: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?q=80&w=1000&auto=format&fit=crop',
    title: "Men's Sartorial Reel",
    subtitle: 'Velvet tuxedos, tailored suits & Agbada',
    href: '/shop?gender=men',
  },
  {
    id: 'pic-atelier-1',
    type: 'photo',
    src: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?q=80&w=1200&auto=format&fit=crop',
    title: 'Precision Bespoke Cut',
    subtitle: 'Custom-fitted silhouettes tailored to your measurements',
    href: '/custom-tailoring',
  },
  {
    id: 'pic-atelier-2',
    type: 'photo',
    src: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?q=80&w=1200&auto=format&fit=crop',
    title: 'Silk Jacquard Luxury',
    subtitle: 'Evening & resort statement ensembles',
    href: '/shop?category=sets',
  },
  {
    id: 'pic-atelier-3',
    type: 'photo',
    src: 'https://images.unsplash.com/photo-1584273143981-41c073dfe8f8?q=80&w=1200&auto=format&fit=crop',
    title: 'Executive Tailoring',
    subtitle: 'Structured wool blazers with gold detailing',
    href: '/shop?category=blazers',
  },
  {
    id: 'pic-atelier-4',
    type: 'photo',
    src: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=1200&auto=format&fit=crop',
    title: 'Ceremonial Elegance',
    subtitle: 'Hand-embroidered Senator & Agbada sets',
    href: '/shop?category=traditional',
  },
];

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'all' | 'videos' | 'photos'>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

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

  const visibleMedia = LOOKBOOK_MEDIA.filter((item) => {
    if (activeTab === 'videos') return item.type === 'video';
    if (activeTab === 'photos') return item.type === 'photo';
    return true;
  });

  const activeLightboxItem = lightboxIndex !== null ? visibleMedia[lightboxIndex] : null;

  return (
    <div className="space-y-16 pb-20">
      
      {/* 1. CONTINUOUS EMERALD SILK & GOLD VIDEO HERO */}
      <section className="relative min-h-[70vh] flex items-center justify-center overflow-hidden border-b-2 border-zamu-gold-500/40 bg-[#071A0F]">
        <div className="absolute inset-0 z-0">
          <video
            src="/videos/hero-atelier.mp4"
            poster="https://images.unsplash.com/photo-1594938298603-c8148c4dae35?q=80&w=1920&auto=format&fit=crop"
            autoPlay
            muted
            loop
            playsInline
            className="w-full h-full object-cover opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#071A0F] via-[#0C2919]/65 to-[#071A0F]/80" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center py-20">
          <div className="flex items-center justify-center gap-3 mb-5">
            <span className="h-px w-12 bg-gradient-to-r from-transparent to-zamu-gold-400" />
            <span className="text-[11px] uppercase tracking-[0.35em] text-zamu-gold-300 font-medium">
              Nairobi Haute Couture
            </span>
            <span className="h-px w-12 bg-gradient-to-l from-transparent to-zamu-gold-400" />
          </div>

          <h1 className="font-serif text-4xl sm:text-6xl font-bold tracking-tight text-[#FAF4E8] leading-tight">
            Crafted for <span className="text-transparent bg-clip-text bg-gold-gradient italic">Royalty</span>.
          </h1>

          <p className="mt-4 text-sm sm:text-base text-[#FAF4E8]/85 max-w-xl mx-auto font-light">
            Ready-to-wear luxury and bespoke custom tailoring for women and men.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/shop"
              className="w-full sm:w-auto px-8 py-3.5 bg-gold-gradient text-zamu-green-950 font-bold text-xs uppercase tracking-widest rounded-full hover:brightness-110 transition-all flex items-center justify-center gap-2 shadow-gold"
            >
              <span>Shop Collection</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/custom-tailoring"
              className="w-full sm:w-auto px-8 py-3.5 border border-zamu-gold-400/60 text-[#FAF4E8] hover:bg-zamu-green-900/70 text-xs uppercase tracking-widest rounded-full transition-all flex items-center justify-center gap-2"
            >
              <Scissors className="w-4 h-4 text-zamu-gold-300" />
              <span>Custom Tailoring</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. FEATURED COLLECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-3">
          <div>
            <span className="text-[11px] uppercase tracking-[0.28em] text-zamu-gold-700 font-semibold block mb-1">
              Curated Wardrobe
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-zamu-green-900">
              Featured Pieces
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-xs uppercase tracking-widest text-zamu-green-900 hover:text-zamu-gold-700 font-semibold flex items-center gap-1"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="h-px w-full bg-gradient-to-r from-zamu-gold-500/50 via-zamu-gold-400/30 to-transparent mb-8" />

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-pulse">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="aspect-[3/4] bg-zamu-cream-200 rounded-2xl border border-zamu-gold-500/20" />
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

      {/* 3. INTERACTIVE LOOKBOOK (VIDEOS & PHOTOS) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-3">
          <div>
            <span className="text-[11px] uppercase tracking-[0.28em] text-zamu-gold-700 font-semibold block mb-1">
              Atelier Showcase
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-zamu-green-900">
              Lookbook &amp; Atelier Motion
            </h2>
          </div>

          <div className="inline-flex items-center gap-1 bg-[#FFFDF9] p-1 rounded-full border border-zamu-gold-500/35 self-start shadow-sm">
            {(['all', 'videos', 'photos'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3.5 py-1 rounded-full text-xs uppercase tracking-wider font-semibold transition-colors ${
                  activeTab === tab
                    ? 'bg-zamu-green-900 text-[#FAF4E8]'
                    : 'text-zamu-charcoal-700 hover:text-zamu-green-900'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
        <div className="h-px w-full bg-gradient-to-r from-zamu-gold-500/50 via-zamu-gold-400/30 to-transparent mb-8" />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleMedia.map((item, idx) => (
            <button
              key={item.id}
              onClick={() => setLightboxIndex(idx)}
              className="group relative aspect-[4/5] rounded-2xl overflow-hidden border border-zamu-gold-500/30 hover:border-zamu-gold-500 transition-all text-left bg-zamu-green-950 shadow-luxury"
            >
              {item.type === 'video' ? (
                <video
                  src={item.src}
                  poster={item.poster}
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
              ) : (
                <Image
                  src={item.src}
                  alt={item.title}
                  fill
                  className="object-cover object-top group-hover:scale-105 transition-transform duration-700"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                />
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-[#071A0F]/90 via-transparent to-black/15" />

              {item.type === 'video' && (
                <span className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#FAF4E8]/90 border border-zamu-gold-500/60 flex items-center justify-center text-zamu-green-900 shadow-sm">
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                </span>
              )}

              <div className="absolute bottom-4 left-4 right-4">
                <h3 className="font-serif text-lg font-semibold text-[#FAF4E8] group-hover:text-zamu-gold-300 transition-colors">
                  {item.title}
                </h3>
                <p className="text-xs text-[#FAF4E8]/80 mt-0.5 line-clamp-1">
                  {item.subtitle}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 4. SHOP BY LINE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link
            href="/shop?gender=women"
            className="group relative h-72 rounded-2xl overflow-hidden border border-zamu-gold-500/35 hover:border-zamu-gold-500 transition-all shadow-luxury"
          >
            <Image
              src="https://images.unsplash.com/photo-1566174053879-31528523f8ae?q=80&w=1000&auto=format&fit=crop"
              alt="Women's Collection"
              fill
              className="object-cover object-top group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#071A0F]/90 via-[#0C2919]/25 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between">
              <h3 className="font-serif text-2xl font-bold text-[#FAF4E8] group-hover:text-zamu-gold-300 transition-colors">
                Women
              </h3>
              <span className="text-xs uppercase tracking-widest text-zamu-gold-300 font-semibold">Shop →</span>
            </div>
          </Link>

          <Link
            href="/shop?gender=men"
            className="group relative h-72 rounded-2xl overflow-hidden border border-zamu-gold-500/35 hover:border-zamu-gold-500 transition-all shadow-luxury"
          >
            <Image
              src="https://images.unsplash.com/photo-1594938298603-c8148c4dae35?q=80&w=1000&auto=format&fit=crop"
              alt="Men's Collection"
              fill
              className="object-cover object-top group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#071A0F]/90 via-[#0C2919]/25 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between">
              <h3 className="font-serif text-2xl font-bold text-[#FAF4E8] group-hover:text-zamu-gold-300 transition-colors">
                Men
              </h3>
              <span className="text-xs uppercase tracking-widest text-zamu-gold-300 font-semibold">Shop →</span>
            </div>
          </Link>

          <Link
            href="/custom-tailoring"
            className="group relative h-72 rounded-2xl overflow-hidden border border-zamu-gold-500/50 bg-[#0C2919] hover:bg-[#143B25] transition-all p-6 flex flex-col justify-between shadow-luxury"
          >
            <div className="w-10 h-10 rounded-full border border-zamu-gold-400/50 flex items-center justify-center text-zamu-gold-300">
              <Scissors className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-2xl font-bold text-[#FAF4E8] group-hover:text-zamu-gold-300 transition-colors">
                Custom Tailoring
              </h3>
              <p className="text-xs text-[#FAF4E8]/80 mt-1.5 leading-relaxed">
                Share your design, fabric choice, and measurements for a bespoke fit.
              </p>
              <span className="inline-block mt-4 text-xs uppercase tracking-widest text-zamu-gold-300 font-semibold">
                Start Request →
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* INTERACTIVE VIDEO & PHOTO LIGHTBOX MODAL */}
      {activeLightboxItem && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-[#071A0F]/85 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative max-w-3xl w-full bg-[#FFFDF9] border border-zamu-gold-500/50 rounded-3xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setLightboxIndex(null)}
              aria-label="Close preview"
              className="absolute top-4 right-4 z-20 p-2 rounded-full bg-[#071A0F]/70 text-[#FAF4E8] hover:bg-[#071A0F] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="relative aspect-[4/5] sm:aspect-[16/10] bg-[#071A0F] flex items-center justify-center">
              {activeLightboxItem.type === 'video' ? (
                <video
                  src={activeLightboxItem.src}
                  poster={activeLightboxItem.poster}
                  controls
                  autoPlay
                  loop
                  playsInline
                  className="w-full h-full object-contain"
                />
              ) : (
                <Image
                  src={activeLightboxItem.src}
                  alt={activeLightboxItem.title}
                  fill
                  className="object-contain"
                />
              )}

              <button
                onClick={() => setLightboxIndex((lightboxIndex - 1 + visibleMedia.length) % visibleMedia.length)}
                aria-label="Previous media"
                className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-[#FFFDF9]/85 text-zamu-green-900 hover:bg-[#FFFDF9] transition-colors shadow-sm"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <button
                onClick={() => setLightboxIndex((lightboxIndex + 1) % visibleMedia.length)}
                aria-label="Next media"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-[#FFFDF9]/85 text-zamu-green-900 hover:bg-[#FFFDF9] transition-colors shadow-sm"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-zamu-gold-500/25 bg-[#FAF4E8]">
              <div>
                <h3 className="font-serif text-xl font-bold text-zamu-green-900">
                  {activeLightboxItem.title}
                </h3>
                <p className="text-xs text-zamu-charcoal-700 mt-0.5">
                  {activeLightboxItem.subtitle}
                </p>
              </div>
              <Link
                href={activeLightboxItem.href}
                onClick={() => setLightboxIndex(null)}
                className="px-6 py-2.5 bg-zamu-green-900 text-[#FAF4E8] hover:bg-zamu-green-800 border border-zamu-gold-500/50 font-bold text-xs uppercase tracking-wider rounded-full text-center shrink-0 transition-colors"
              >
                Explore Style →
              </Link>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
