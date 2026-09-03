'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  ArrowRight, 
  Scissors, 
  Sparkles, 
  ShieldCheck, 
  Truck, 
  Star, 
  CheckCircle2, 
  Crown,
  Ruler,
  Layers,
  ChevronRight,
  MessageSquare
} from 'lucide-react';
import { ProductCard } from '@/components/product-card';
import { Product, Review } from '@/lib/types';
import { dataService } from '@/lib/supabaseClient';
import { formatPrice } from '@/lib/utils';
import { useZamuStore } from '@/lib/store';

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const { currency } = useZamuStore();

  useEffect(() => {
    async function loadData() {
      try {
        const [prodList, revList] = await Promise.all([
          dataService.getProducts(),
          dataService.getReviews(),
        ]);
        setProducts(prodList);
        setReviews(revList.slice(0, 3));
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
    <div className="space-y-20 pb-20">
      
      {/* 1. HERO SECTION */}
      <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden border-b border-zamu-gold-600/30">
        
        {/* Background Image & Emerald Gradient Overlay */}
        <div className="absolute inset-0 z-0">
          <Image
            src="https://images.unsplash.com/photo-1594938298603-c8148c4dae35?q=80&w=1920&auto=format&fit=crop"
            alt="Zamu Wear Haute Couture"
            fill
            priority
            className="object-cover object-center opacity-30 scale-105 transition-transform duration-10000"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#03140E] via-[#06231B]/80 to-[#03140E]/90" />
          <div className="absolute inset-0 bg-[radial-gradient(#D4AF37_1px,transparent_1px)] [background-size:24px_24px] opacity-10" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center py-20">
          
          {/* Official Emblem Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-zamu-green-900/90 border border-zamu-gold-500/50 shadow-gold mb-8 animate-fadeIn">
            <Crown className="w-4 h-4 text-zamu-gold-400" />
            <span className="text-xs uppercase tracking-[0.25em] text-zamu-gold-300 font-semibold">
              The Sovereign Collection & Bespoke Atelier
            </span>
          </div>

          {/* Main Title */}
          <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight text-white leading-tight sm:leading-tight">
            Crafted for <span className="text-transparent bg-clip-text bg-gold-gradient italic">Royalty</span>.<br />
            Tailored for Distinction.
          </h1>

          <p className="mt-6 text-sm sm:text-lg text-emerald-200/90 max-w-2xl mx-auto font-light leading-relaxed">
            Welcome to <strong className="text-zamu-gold-300 font-serif">Zamu Wear</strong>. Where world-class bespoke tailoring meets regal African haute couture for women and men. Hand-tailored in Nairobi with expedited delivery countrywide.
          </p>

          {/* Action CTAs */}
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/shop"
              className="w-full sm:w-auto px-8 py-4 bg-gold-gradient text-zamu-green-950 font-bold text-xs sm:text-sm uppercase tracking-widest rounded-xl shadow-gold-lg hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-3"
            >
              <span>Explore Ready-to-Wear</span>
              <ArrowRight className="w-4 h-4 text-zamu-green-950" />
            </Link>

            <Link
              href="/custom-tailoring"
              className="w-full sm:w-auto px-8 py-4 bg-zamu-green-900/80 border border-zamu-gold-500/50 text-zamu-gold-300 hover:bg-zamu-green-800 text-xs sm:text-sm uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-2.5 hover:border-zamu-gold-400 shadow-sm"
            >
              <Scissors className="w-4 h-4 text-zamu-gold-400" />
              <span>Request Custom Tailoring</span>
            </Link>
          </div>

          {/* Trust Highlights */}
          <div className="mt-14 pt-10 border-t border-zamu-gold-800/30 grid grid-cols-2 md:grid-cols-4 gap-6 text-left max-w-4xl mx-auto">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-zamu-green-900/60 border border-zamu-gold-500/30 text-zamu-gold-400">
                <Crown className="w-4 h-4" />
              </div>
              <div className="text-xs">
                <p className="font-bold text-white">100% Bespoke</p>
                <p className="text-emerald-300/70">Master Atelier Cut</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-zamu-green-900/60 border border-zamu-gold-500/30 text-zamu-gold-400">
                <Truck className="w-4 h-4" />
              </div>
              <div className="text-xs">
                <p className="font-bold text-white">Sacco & Courier</p>
                <p className="text-emerald-300/70">Nationwide Shipping</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-zamu-green-900/60 border border-zamu-gold-500/30 text-zamu-gold-400">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div className="text-xs">
                <p className="font-bold text-white">M-PESA STK Push</p>
                <p className="text-emerald-300/70">Instant Phone Prompt</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-zamu-green-900/60 border border-zamu-gold-500/30 text-zamu-gold-400">
                <Star className="w-4 h-4 fill-zamu-gold-400" />
              </div>
              <div className="text-xs">
                <p className="font-bold text-white">4.9/5 Rating</p>
                <p className="text-emerald-300/70">Verified Client Reviews</p>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* 2. CURATED COLLECTIONS GRID (WOMEN, MEN, BESPOKE) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs uppercase tracking-[0.25em] text-zamu-gold-400 font-semibold block mb-2">
            Curated Lines
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white">
            Designed for Modern Elegance
          </h2>
          <p className="text-xs sm:text-sm text-emerald-300/70 mt-2">
            Explore ready-to-wear silhouettes or request tailor-made couture personalized to your measurements.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Women's Collection Card */}
          <Link
            href="/shop?gender=women"
            className="group relative h-96 rounded-3xl overflow-hidden border border-zamu-gold-800/40 hover:border-zamu-gold-500/60 transition-all duration-500 shadow-luxury"
          >
            <Image
              src="https://images.unsplash.com/photo-1566174053879-31528523f8ae?q=80&w=1000&auto=format&fit=crop"
              alt="Women's Haute Couture"
              fill
              className="object-cover object-top group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-zamu-green-950 via-zamu-green-950/40 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6">
              <span className="text-[10px] tracking-widest uppercase text-zamu-gold-400 font-semibold bg-zamu-green-950/80 px-2.5 py-1 rounded-full border border-zamu-gold-500/30">
                Haute Couture
              </span>
              <h3 className="font-serif text-2xl font-bold text-white mt-2 group-hover:text-zamu-gold-300 transition-colors">
                Women&apos;s Collection
              </h3>
              <p className="text-xs text-emerald-200/80 mt-1 line-clamp-2">
                Corseted mermaid gowns, silk satin draped dresses & double-breasted power blazers.
              </p>
              <div className="mt-4 flex items-center text-xs text-zamu-gold-400 font-semibold gap-1 group-hover:translate-x-1 transition-transform">
                <span>Shop Women</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>
          </Link>

          {/* Men's Collection Card */}
          <Link
            href="/shop?gender=men"
            className="group relative h-96 rounded-3xl overflow-hidden border border-zamu-gold-800/40 hover:border-zamu-gold-500/60 transition-all duration-500 shadow-luxury"
          >
            <Image
              src="https://images.unsplash.com/photo-1594938298603-c8148c4dae35?q=80&w=1000&auto=format&fit=crop"
              alt="Men's Tailored Suits"
              fill
              className="object-cover object-top group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-zamu-green-950 via-zamu-green-950/40 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6">
              <span className="text-[10px] tracking-widest uppercase text-zamu-gold-400 font-semibold bg-zamu-green-950/80 px-2.5 py-1 rounded-full border border-zamu-gold-500/30">
                Sartorial Excellence
              </span>
              <h3 className="font-serif text-2xl font-bold text-white mt-2 group-hover:text-zamu-gold-300 transition-colors">
                Men&apos;s Collection
              </h3>
              <p className="text-xs text-emerald-200/80 mt-1 line-clamp-2">
                Italian velvet tuxedos, 3-piece safari linen suits & imperial embroidered Agbada.
              </p>
              <div className="mt-4 flex items-center text-xs text-zamu-gold-400 font-semibold gap-1 group-hover:translate-x-1 transition-transform">
                <span>Shop Men</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>
          </Link>

          {/* Custom Bespoke Tailoring Card */}
          <Link
            href="/custom-tailoring"
            className="group relative h-96 rounded-3xl overflow-hidden border border-zamu-gold-500/60 transition-all duration-500 shadow-gold bg-gradient-to-br from-zamu-green-900 to-zamu-green-950 p-6 flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-zamu-gold-500/20 border border-zamu-gold-500/50 flex items-center justify-center text-zamu-gold-400">
                <Scissors className="w-6 h-6" />
              </div>
              <span className="inline-block text-[10px] tracking-widest uppercase text-zamu-gold-300 font-bold bg-zamu-gold-500/20 px-3 py-1 rounded-full border border-zamu-gold-500/40">
                Signature Service
              </span>
              <h3 className="font-serif text-2xl font-bold text-white">
                Request Custom Tailoring
              </h3>
              <p className="text-xs text-emerald-200/80 leading-relaxed">
                Have a dream outfit in mind? Send us your reference photos, measurements, and fabric preferences. Our atelier tailors will bring it to life with precision fittings.
              </p>
            </div>

            <div className="pt-4 border-t border-zamu-gold-800/50 flex items-center justify-between">
              <span className="text-xs text-zamu-gold-300 font-bold">Launch Tailoring Studio</span>
              <div className="w-8 h-8 rounded-full bg-gold-gradient text-zamu-green-950 flex items-center justify-center group-hover:translate-x-1 transition-transform">
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          </Link>

        </div>
      </section>

      {/* 3. FEATURED PRODUCTS SPOTLIGHT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs uppercase tracking-[0.25em] text-zamu-gold-400 font-semibold block mb-1">
              Ready-to-Wear
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white">
              Signature Masterpieces
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-xs uppercase tracking-wider text-zamu-gold-400 hover:text-zamu-gold-200 font-bold flex items-center gap-1 group"
          >
            <span>View Full Catalog</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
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

      {/* 4. HOW BESPOKE CUSTOM TAILORING WORKS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-b from-zamu-green-900/90 to-zamu-green-950 p-8 sm:p-12 rounded-3xl border border-zamu-gold-500/30 shadow-2xl relative overflow-hidden">
          
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs uppercase tracking-[0.25em] text-zamu-gold-400 font-semibold block mb-2">
              The Atelier Experience
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white">
              How Custom Tailoring Works
            </h2>
            <p className="text-xs sm:text-sm text-emerald-300/70 mt-2">
              From your initial concept to the final handcrafted stitch, we deliver perfection.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 relative">
            
            {/* Step 1 */}
            <div className="bg-zamu-green-950/80 p-6 rounded-2xl border border-zamu-gold-800/30 relative space-y-3">
              <span className="text-3xl font-serif font-bold text-zamu-gold-500/30 absolute top-4 right-4">01</span>
              <div className="w-10 h-10 rounded-xl bg-zamu-green-900 flex items-center justify-center text-zamu-gold-400 border border-zamu-gold-500/30">
                <Layers className="w-5 h-5" />
              </div>
              <h4 className="font-serif text-base font-bold text-white">Select Style & Fabric</h4>
              <p className="text-xs text-emerald-300/70 leading-relaxed">
                Choose your garment silhouette (Suit, Gown, Tuxedo, Agbada) and luxury fabric (Italian Velvet, Silk, Wool).
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-zamu-green-950/80 p-6 rounded-2xl border border-zamu-gold-800/30 relative space-y-3">
              <span className="text-3xl font-serif font-bold text-zamu-gold-500/30 absolute top-4 right-4">02</span>
              <div className="w-10 h-10 rounded-xl bg-zamu-green-900 flex items-center justify-center text-zamu-gold-400 border border-zamu-gold-500/30">
                <Ruler className="w-5 h-5" />
              </div>
              <h4 className="font-serif text-base font-bold text-white">Submit Measurements</h4>
              <p className="text-xs text-emerald-300/70 leading-relaxed">
                Follow our simple visual measurement guide or book a private fitting session at our Nairobi atelier.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-zamu-green-950/80 p-6 rounded-2xl border border-zamu-gold-800/30 relative space-y-3">
              <span className="text-3xl font-serif font-bold text-zamu-gold-500/30 absolute top-4 right-4">03</span>
              <div className="w-10 h-10 rounded-xl bg-zamu-green-900 flex items-center justify-center text-zamu-gold-400 border border-zamu-gold-500/30">
                <Scissors className="w-5 h-5" />
              </div>
              <h4 className="font-serif text-base font-bold text-white">Master Tailoring</h4>
              <p className="text-xs text-emerald-300/70 leading-relaxed">
                Our master cutters cut and stitch your garment, providing live milestone updates directly on the portal.
              </p>
            </div>

            {/* Step 4 */}
            <div className="bg-zamu-green-950/80 p-6 rounded-2xl border border-zamu-gold-800/30 relative space-y-3">
              <span className="text-3xl font-serif font-bold text-zamu-gold-500/30 absolute top-4 right-4">04</span>
              <div className="w-10 h-10 rounded-xl bg-zamu-green-900 flex items-center justify-center text-zamu-gold-400 border border-zamu-gold-500/30">
                <Truck className="w-5 h-5" />
              </div>
              <h4 className="font-serif text-base font-bold text-white">Fitting & Delivery</h4>
              <p className="text-xs text-emerald-300/70 leading-relaxed">
                Receive your garment steamed in luxury packaging via courier or your preferred Bus Sacco countrywide.
              </p>
            </div>

          </div>

          <div className="mt-10 text-center">
            <Link
              href="/custom-tailoring"
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-gold-gradient text-zamu-green-950 font-bold text-xs sm:text-sm uppercase tracking-wider rounded-xl shadow-gold hover:brightness-110 transition-all"
            >
              <Scissors className="w-4 h-4 text-zamu-green-950" />
              <span>Start Your Bespoke Order</span>
            </Link>
          </div>

        </div>
      </section>

      {/* 5. CLIENT REVIEWS & VERIFIED OWNER REPLIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs uppercase tracking-[0.25em] text-zamu-gold-400 font-semibold block mb-1">
              Social Proof
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white">
              Client Stories & Recommendations
            </h2>
          </div>
          <Link
            href="/reviews"
            className="text-xs uppercase tracking-wider text-zamu-gold-400 hover:text-zamu-gold-200 font-bold flex items-center gap-1 group"
          >
            <span>Read All Reviews</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="bg-zamu-green-900/40 p-6 rounded-2xl border border-zamu-gold-800/30 flex flex-col justify-between space-y-4 hover:border-zamu-gold-500/40 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, idx) => (
                      <Star
                        key={idx}
                        className={`w-3.5 h-3.5 ${
                          idx < rev.rating
                            ? 'text-zamu-gold-400 fill-zamu-gold-400'
                            : 'text-emerald-800'
                        }`}
                      />
                    ))}
                  </div>
                  {rev.verified_purchase && (
                    <span className="text-[10px] text-emerald-300 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-600/30 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      <span>Verified Client</span>
                    </span>
                  )}
                </div>

                <p className="text-xs text-emerald-100/90 leading-relaxed italic">
                  &quot;{rev.comment}&quot;
                </p>

                <div className="mt-4 pt-3 border-t border-zamu-gold-900/50 flex items-center justify-between text-xs">
                  <span className="font-serif font-bold text-white">{rev.customer_name}</span>
                  <span className="text-[11px] text-emerald-400/60">{rev.customer_city}</span>
                </div>
              </div>

              {/* Verified Owner Reply Badge */}
              {rev.owner_reply && (
                <div className="bg-zamu-green-950/90 p-3 rounded-xl border border-zamu-gold-500/40 text-[11px] space-y-1">
                  <div className="flex items-center gap-1.5 text-zamu-gold-300 font-bold">
                    <Crown className="w-3 h-3 text-zamu-gold-400" />
                    <span>Zamu Wear Owner Reply</span>
                  </div>
                  <p className="text-emerald-200/80 italic">
                    {rev.owner_reply}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}
