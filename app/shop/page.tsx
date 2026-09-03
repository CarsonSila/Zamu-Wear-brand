'use client';

import React, { useState, useEffect, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { 
  Filter, 
  SlidersHorizontal, 
  Sparkles, 
  Scissors, 
  Check, 
  X,
  Search,
  Grid,
  ListFilter
} from 'lucide-react';
import { ProductCard } from '@/components/product-card';
import { Product, GarmentCategory, GarmentGender } from '@/lib/types';
import { dataService } from '@/lib/supabaseClient';
import Link from 'next/link';

function ShopContent() {
  const searchParams = useSearchParams();
  const initialGender = (searchParams.get('gender') as GarmentGender) || 'all';
  const initialCategory = (searchParams.get('category') as GarmentCategory) || 'all';
  const initialQuery = searchParams.get('q') || '';
  const initialWishlistOnly = searchParams.get('wishlist') === 'true';

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedGender, setSelectedGender] = useState<string>(initialGender);
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'newest'>('featured');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const data = await dataService.getProducts();
        setProducts(data);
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
  }, []);

  // Synchronize URL parameters if they change
  useEffect(() => {
    if (searchParams.get('gender')) setSelectedGender(searchParams.get('gender')!);
    if (searchParams.get('category')) setSelectedCategory(searchParams.get('category')!);
    if (searchParams.get('q')) setSearchQuery(searchParams.get('q')!);
  }, [searchParams]);

  const categories = [
    { id: 'all', name: 'All Categories' },
    { id: 'suits', name: 'Suits & Tuxedos' },
    { id: 'gowns', name: 'Corseted Gowns' },
    { id: 'dresses', name: 'Dresses' },
    { id: 'blazers', name: 'Power Blazers' },
    { id: 'sets', name: 'Co-ord Sets' },
    { id: 'traditional', name: 'African Fusion / Agbada' },
    { id: 'accessories', name: 'Insignia Accessories' },
  ];

  const genders = [
    { id: 'all', name: 'All Collections' },
    { id: 'women', name: "Women's Couture" },
    { id: 'men', name: "Men's Sartorial" },
    { id: 'unisex', name: 'Unisex Accessories' },
  ];

  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        // Gender filter
        if (selectedGender !== 'all' && p.gender !== selectedGender && p.gender !== 'unisex') {
          return false;
        }
        // Category filter
        if (selectedCategory !== 'all' && p.category !== selectedCategory) {
          return false;
        }
        // In-Stock filter
        if (inStockOnly && (!p.in_stock || p.stock_count <= 0)) {
          return false;
        }
        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchName = p.name.toLowerCase().includes(q);
          const matchDesc = p.description.toLowerCase().includes(q);
          const matchCat = p.category.toLowerCase().includes(q);
          const matchMat = p.materials?.toLowerCase().includes(q);
          if (!matchName && !matchDesc && !matchCat && !matchMat) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        if (sortBy === 'newest') return (b.is_new_arrival ? 1 : 0) - (a.is_new_arrival ? 1 : 0);
        return (b.is_featured ? 1 : 0) - (a.is_featured ? 1 : 0);
      });
  }, [products, selectedGender, selectedCategory, inStockOnly, searchQuery, sortBy]);

  const resetFilters = () => {
    setSelectedGender('all');
    setSelectedCategory('all');
    setInStockOnly(false);
    setSearchQuery('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* PAGE TITLE & BESPOKE STUDIO BANNER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-zamu-gold-800/30">
        <div>
          <span className="text-xs uppercase tracking-[0.25em] text-zamu-gold-400 font-semibold">
            Haute Couture Catalog
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white mt-1">
            Zamu Wear Collections
          </h1>
          <p className="text-xs sm:text-sm text-emerald-300/70 mt-1">
            Showing <strong className="text-white">{filteredProducts.length}</strong> handcrafted luxury garments
          </p>
        </div>

        <Link
          href="/custom-tailoring"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-zamu-green-900 border border-zamu-gold-500/50 text-zamu-gold-300 rounded-xl hover:bg-zamu-green-800 text-xs font-semibold shadow-gold transition-all"
        >
          <Scissors className="w-4 h-4 text-zamu-gold-400" />
          <span>Need a Custom Design? Request Tailoring</span>
        </Link>
      </div>

      {/* FILTER BAR CONTROLS */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-zamu-green-950 p-4 rounded-2xl border border-zamu-gold-800/30">
        
        {/* Gender Tabs (Desktop) */}
        <div className="flex items-center gap-1 bg-zamu-green-900 p-1 rounded-xl border border-zamu-gold-800/40">
          {genders.map((g) => (
            <button
              key={g.id}
              onClick={() => setSelectedGender(g.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                selectedGender === g.id
                  ? 'bg-gold-gradient text-zamu-green-950 shadow-sm'
                  : 'text-emerald-300 hover:text-white'
              }`}
            >
              {g.name}
            </button>
          ))}
        </div>

        {/* Search input */}
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <input
            type="text"
            placeholder="Search dress, suit, fabric..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-zamu-green-900 text-white placeholder-emerald-400/50 pl-9 pr-4 py-2 rounded-xl border border-zamu-gold-800/40 text-xs focus:outline-none focus:ring-1 focus:ring-zamu-gold-400"
          />
          <Search className="w-4 h-4 text-zamu-gold-400 absolute left-3 top-2.5" />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-2 text-emerald-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* In-Stock & Sorting */}
        <div className="flex items-center gap-3">
          {/* In Stock Toggle */}
          <label className="flex items-center gap-2 text-xs text-emerald-200 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="rounded bg-zamu-green-900 border-zamu-gold-600 text-zamu-gold-500 focus:ring-0 focus:ring-offset-0 w-4 h-4"
            />
            <span>In Stock Only</span>
          </label>

          {/* Sort By Dropdown */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            aria-label="Sort products"
            className="bg-zamu-green-900 text-xs text-white border border-zamu-gold-800/40 rounded-xl px-3 py-2 focus:outline-none focus:ring-1 focus:ring-zamu-gold-400"
          >
            <option value="featured">Sort: Featured</option>
            <option value="newest">Sort: New Arrivals</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>

      </div>

      {/* CATEGORY CHIPS */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {categories.map((c) => (
          <button
            key={c.id}
            onClick={() => setSelectedCategory(c.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all border ${
              selectedCategory === c.id
                ? 'bg-zamu-gold-500/20 text-zamu-gold-300 border-zamu-gold-400 font-bold shadow-sm'
                : 'bg-zamu-green-950 text-emerald-300/80 border-zamu-gold-900/40 hover:border-zamu-gold-600'
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* PRODUCTS GRID */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-pulse">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div key={n} className="aspect-[3/4] bg-zamu-green-900/40 rounded-2xl border border-zamu-gold-800/20" />
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-zamu-green-950 rounded-3xl p-12 text-center border border-zamu-gold-800/40 max-w-lg mx-auto space-y-4">
          <div className="w-16 h-16 rounded-full bg-zamu-green-900 flex items-center justify-center mx-auto text-zamu-gold-400 border border-zamu-gold-500/30">
            <Scissors className="w-8 h-8" />
          </div>
          <h3 className="font-serif text-xl font-bold text-white">No exact ready-to-wear match found</h3>
          <p className="text-xs text-emerald-300/70 leading-relaxed">
            We haven&apos;t found a catalog item with your current filters, but our master atelier can hand-tailor your dream design from scratch!
          </p>
          <div className="flex flex-col sm:flex-row gap-2 justify-center pt-2">
            <button
              onClick={resetFilters}
              className="px-4 py-2 bg-zamu-green-900 border border-zamu-gold-800/40 text-xs font-semibold rounded-xl text-emerald-200 hover:text-white"
            >
              Reset Filters
            </button>
            <Link
              href="/custom-tailoring"
              className="px-5 py-2 bg-gold-gradient text-zamu-green-950 text-xs font-bold uppercase tracking-wider rounded-xl shadow-gold"
            >
              Request Custom Design
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      {/* BOTTOM BESPOKE ENGAGEMENT CARD */}
      <div className="mt-16 bg-gradient-to-r from-zamu-green-950 via-zamu-green-900 to-zamu-green-950 p-8 rounded-3xl border border-zamu-gold-500/40 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl">
        <div className="space-y-2 text-center md:text-left">
          <span className="text-xs uppercase tracking-[0.25em] text-zamu-gold-400 font-bold">
            Private Atelier Service
          </span>
          <h3 className="font-serif text-2xl font-bold text-white">
            Looking for a Specific Color or Custom Silhouette?
          </h3>
          <p className="text-xs text-emerald-200/80 max-w-xl">
            Our atelier tailors accept custom requests for weddings, galas, red carpet events, and corporate wardrobes. We offer home fittings in Nairobi or virtual measurement assistance.
          </p>
        </div>

        <Link
          href="/custom-tailoring"
          className="px-8 py-3.5 bg-gold-gradient text-zamu-green-950 font-bold text-xs uppercase tracking-widest rounded-xl shadow-gold hover:brightness-110 shrink-0"
        >
          Book Custom Fitting
        </Link>
      </div>

    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-zamu-gold-400 font-serif">Loading Collections...</div>}>
      <ShopContent />
    </Suspense>
  );
}
