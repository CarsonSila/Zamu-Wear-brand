'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { 
  ShoppingBag, 
  Heart, 
  Search, 
  Menu, 
  X, 
  Scissors, 
  ShieldCheck, 
  UserCheck, 
  Sparkles,
  Truck,
  MessageSquare
} from 'lucide-react';
import { useZamuStore } from '@/lib/store';
import { cn } from '@/lib/utils';

export function Navbar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const { 
    getCartCount, 
    setIsCartOpen, 
    wishlist, 
    currency, 
    setCurrency, 
    activeRole, 
    setActiveRole 
  } = useZamuStore();

  const cartCount = getCartCount();

  const navLinks = [
    { name: 'Collections', href: '/shop' },
    { name: 'Women', href: '/shop?gender=women' },
    { name: 'Men', href: '/shop?gender=men' },
    { name: 'Bespoke Tailoring', href: '/custom-tailoring', highlight: true },
    { name: 'Reviews', href: '/reviews' },
    { name: 'Track Order', href: '/order-tracking' },
  ];

  return (
    <>
      {/* TOP ANNOUNCEMENT BAR */}
      <div className="bg-zamu-green-950 text-zamu-gold-300 text-xs py-2 px-4 border-b border-zamu-gold-800/30">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2 text-center sm:text-left">
          <div className="flex items-center gap-2 justify-center">
            <Sparkles className="w-3.5 h-3.5 text-zamu-gold-400 animate-pulse" />
            <span>
              <strong className="text-zamu-gold-200">ZAMU WEAR HAUTE COUTURE</strong> — Bespoke Tailoring & Luxury Ready-to-Wear
            </span>
          </div>

          <div className="flex items-center gap-4 text-[11px] justify-center">
            <div className="flex items-center gap-1.5 text-emerald-200/80">
              <Truck className="w-3.5 h-3.5 text-zamu-gold-400" />
              <span>Doorstep Courier & Countrywide Bus Sacco Parcels</span>
            </div>

            <div className="h-3 w-px bg-zamu-gold-800/40 hidden md:block" />

            {/* Currency Selector */}
            <div className="flex items-center space-x-1 bg-black/40 rounded px-2 py-0.5 border border-zamu-gold-700/30">
              <button
                onClick={() => setCurrency('KES')}
                className={cn(
                  'px-1.5 py-0.5 rounded transition-all',
                  currency === 'KES' ? 'bg-zamu-gold-500 text-zamu-green-950 font-bold' : 'text-zamu-gold-400 hover:text-white'
                )}
              >
                KES (Ksh)
              </button>
              <button
                onClick={() => setCurrency('USD')}
                className={cn(
                  'px-1.5 py-0.5 rounded transition-all',
                  currency === 'USD' ? 'bg-zamu-gold-500 text-zamu-green-950 font-bold' : 'text-zamu-gold-400 hover:text-white'
                )}
              >
                USD ($)
              </button>
            </div>

            {/* Role Switcher (Storefront vs Owner Admin) */}
            <Link
              href={pathname.startsWith('/admin') ? '/' : '/admin'}
              onClick={() => setActiveRole(pathname.startsWith('/admin') ? 'customer' : 'owner')}
              className={cn(
                'flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition-all shadow-sm border',
                pathname.startsWith('/admin')
                  ? 'bg-amber-400/20 text-amber-300 border-amber-500/50 hover:bg-amber-400/30'
                  : 'bg-zamu-gold-500/20 text-zamu-gold-300 border-zamu-gold-500/40 hover:bg-zamu-gold-500/30'
              )}
            >
              {pathname.startsWith('/admin') ? (
                <>
                  <UserCheck className="w-3.5 h-3.5 text-amber-400" />
                  <span>Exit Admin View</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-3.5 h-3.5 text-zamu-gold-400" />
                  <span>Owner Portal</span>
                </>
              )}
            </Link>
          </div>
        </div>
      </div>

      {/* MAIN NAVIGATION HEADER */}
      <header className="sticky top-0 z-40 bg-zamu-green-900/95 backdrop-blur-md border-b border-zamu-gold-600/20 transition-all duration-300 shadow-luxury">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            
            {/* Mobile menu trigger */}
            <div className="flex items-center lg:hidden">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="text-zamu-gold-300 hover:text-white p-2 rounded-md focus:outline-none"
                aria-label="Toggle Navigation Menu"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>

            {/* BRAND LOGO */}
            <Link href="/" className="flex items-center gap-3 group">
              <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-lg overflow-hidden border border-zamu-gold-500/50 shadow-gold group-hover:scale-105 transition-transform duration-300 bg-zamu-green-950 flex items-center justify-center">
                <Image
                  src="/images/logo.jpg"
                  alt="Zamu Wear Luxury Logo"
                  width={56}
                  height={56}
                  className="object-cover w-full h-full"
                  priority
                />
              </div>
              <div className="flex flex-col">
                <span className="font-serif text-xl sm:text-2xl tracking-[0.25em] font-bold text-transparent bg-clip-text bg-gold-gradient group-hover:opacity-90 transition-opacity">
                  ZAMU
                </span>
                <span className="text-[10px] tracking-[0.35em] text-zamu-gold-300/90 font-light -mt-1 uppercase">
                  W E A R
                </span>
              </div>
            </Link>

            {/* DESKTOP NAVIGATION LINKS */}
            <nav className="hidden lg:flex items-center space-x-8">
              {navLinks.map((link) => {
                const isActive = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href) && link.href.length > 1);
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    className={cn(
                      'text-sm tracking-widest uppercase transition-all duration-200 py-1 relative font-medium',
                      link.highlight
                        ? 'text-zamu-gold-400 hover:text-zamu-gold-200 flex items-center gap-1.5 font-semibold bg-zamu-gold-500/10 px-3 py-1.5 rounded-full border border-zamu-gold-500/30 shadow-gold'
                        : isActive
                        ? 'text-zamu-gold-400 font-semibold'
                        : 'text-emerald-100/80 hover:text-zamu-gold-300'
                    )}
                  >
                    {link.highlight && <Scissors className="w-3.5 h-3.5 text-zamu-gold-400" />}
                    <span>{link.name}</span>
                    {isActive && !link.highlight && (
                      <span className="absolute bottom-0 left-0 w-full h-0.5 bg-gold-gradient rounded-full" />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* ACTION ICONS & CART DRAWER TRIGGER */}
            <div className="flex items-center space-x-4 sm:space-x-5">
              {/* Search Toggle */}
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="text-emerald-200 hover:text-zamu-gold-400 transition-colors p-2 rounded-full hover:bg-white/5"
                aria-label="Search Catalog"
              >
                <Search className="w-5 h-5" />
              </button>

              {/* Wishlist Link */}
              <Link
                href="/shop?wishlist=true"
                className="relative text-emerald-200 hover:text-zamu-gold-400 transition-colors p-2 rounded-full hover:bg-white/5 hidden sm:block"
                aria-label="Wishlist"
              >
                <Heart className="w-5 h-5" />
                {wishlist.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-rose-600 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-sm">
                    {wishlist.length}
                  </span>
                )}
              </Link>

              {/* Cart Drawer Trigger */}
              <button
                onClick={() => setIsCartOpen(true)}
                className="relative flex items-center gap-2 bg-gradient-to-r from-zamu-gold-600 to-zamu-gold-400 text-zamu-green-950 px-3.5 py-2 rounded-full font-semibold text-xs sm:text-sm hover:brightness-110 active:scale-95 transition-all shadow-gold"
                aria-label="Open Shopping Bag"
              >
                <ShoppingBag className="w-4 h-4 text-zamu-green-950" />
                <span className="hidden sm:inline">Bag</span>
                <span className="bg-zamu-green-950 text-zamu-gold-400 text-[11px] font-bold px-1.5 py-0.2 rounded-full min-w-[20px] text-center border border-zamu-gold-400/40">
                  {cartCount}
                </span>
              </button>
            </div>
          </div>

          {/* SEARCH BAR EXPANSION */}
          {searchOpen && (
            <div className="py-3 pb-4 border-t border-zamu-gold-800/30 animate-fadeIn">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (searchQuery.trim()) {
                    window.location.href = `/shop?q=${encodeURIComponent(searchQuery.trim())}`;
                  }
                }}
                className="relative max-w-2xl mx-auto"
              >
                <input
                  type="text"
                  placeholder="Search velvet tuxedos, corseted gowns, blazers, fabric..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-zamu-green-950/90 text-white placeholder-emerald-400/50 pl-11 pr-24 py-2.5 rounded-full border border-zamu-gold-500/40 focus:outline-none focus:ring-2 focus:ring-zamu-gold-400 text-sm"
                  autoFocus
                />
                <Search className="w-4 h-4 text-zamu-gold-400 absolute left-4 top-3.5" />
                <button
                  type="submit"
                  className="absolute right-2 top-1.5 bg-zamu-gold-500 text-zamu-green-950 text-xs font-bold px-4 py-1.5 rounded-full hover:bg-zamu-gold-400 transition-colors"
                >
                  Search
                </button>
              </form>
            </div>
          )}
        </div>

        {/* MOBILE NAVIGATION DRAWER */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-zamu-green-950 border-b border-zamu-gold-600/30 px-4 pt-3 pb-6 space-y-3">
            <div className="grid grid-cols-2 gap-2 pb-2">
              <Link
                href="/shop?gender=women"
                onClick={() => setMobileMenuOpen(false)}
                className="bg-zamu-green-900/60 p-3 rounded-lg border border-zamu-gold-600/20 text-center text-zamu-gold-200 font-serif text-sm font-semibold hover:border-zamu-gold-400"
              >
                Women's Haute
              </Link>
              <Link
                href="/shop?gender=men"
                onClick={() => setMobileMenuOpen(false)}
                className="bg-zamu-green-900/60 p-3 rounded-lg border border-zamu-gold-600/20 text-center text-zamu-gold-200 font-serif text-sm font-semibold hover:border-zamu-gold-400"
              >
                Men's Tailored
              </Link>
            </div>

            <Link
              href="/custom-tailoring"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between p-3 rounded-lg bg-gradient-to-r from-zamu-gold-600/20 to-zamu-green-800 border border-zamu-gold-500/50 text-zamu-gold-300 font-medium text-sm"
            >
              <div className="flex items-center gap-2">
                <Scissors className="w-4 h-4 text-zamu-gold-400" />
                <span>Request Custom Tailoring</span>
              </div>
              <span className="text-xs bg-zamu-gold-500 text-zamu-green-950 font-bold px-2 py-0.5 rounded">Bespoke</span>
            </Link>

            <div className="space-y-1 pt-2 border-t border-emerald-800/40">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-md text-sm uppercase tracking-wider text-emerald-100 hover:text-zamu-gold-300 hover:bg-white/5"
                >
                  {link.name}
                </Link>
              ))}
            </div>

            <div className="pt-3 border-t border-emerald-800/40 flex items-center justify-between text-xs text-emerald-300/80">
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-1.5 text-zamu-gold-400 font-medium"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Owner Admin Portal</span>
              </Link>
              <span>Nairobi Atelier</span>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
