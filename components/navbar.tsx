'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { 
  ShoppingBag, 
  Search, 
  Menu, 
  X, 
  Scissors, 
  ShieldCheck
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
    currency, 
    setCurrency, 
    setActiveRole 
  } = useZamuStore();

  const cartCount = getCartCount();

  const navLinks = [
    { name: 'Shop', href: '/shop' },
    { name: 'Women', href: '/shop?gender=women' },
    { name: 'Men', href: '/shop?gender=men' },
    { name: 'Custom Tailoring', href: '/custom-tailoring' },
    { name: 'Reviews', href: '/reviews' },
  ];

  return (
    <>
      {/* MAIN NAVIGATION HEADER */}
      <header className="sticky top-0 z-40 bg-zamu-green-950/95 backdrop-blur-md border-b border-zamu-gold-600/20 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-18">
            
            {/* Mobile menu trigger */}
            <div className="flex items-center lg:hidden">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="text-zamu-gold-300 hover:text-white p-2 rounded-md focus:outline-none"
                aria-label="Toggle Navigation Menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>

            {/* BRAND LOGO */}
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="relative w-10 h-10 rounded-lg overflow-hidden border border-zamu-gold-500/40 bg-zamu-green-950 flex items-center justify-center">
                <Image
                  src="/images/logo.jpg"
                  alt="Zamu Wear Logo"
                  width={40}
                  height={40}
                  className="object-cover w-full h-full"
                  priority
                />
              </div>
              <div className="flex flex-col">
                <span className="font-serif text-lg sm:text-xl tracking-[0.22em] font-bold text-transparent bg-clip-text bg-gold-gradient">
                  ZAMU
                </span>
                <span className="text-[9px] tracking-[0.35em] text-zamu-gold-300/80 font-light -mt-1 uppercase">
                  WEAR
                </span>
              </div>
            </Link>

            {/* DESKTOP NAVIGATION LINKS */}
            <nav className="hidden lg:flex items-center space-x-7">
              {navLinks.map((link) => {
                const isActive = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href.split('?')[0]) && link.href.indexOf('?') === -1);
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    className={cn(
                      'text-xs tracking-[0.18em] uppercase transition-colors py-1 relative font-medium',
                      isActive
                        ? 'text-zamu-gold-400'
                        : 'text-rose-100/80 hover:text-zamu-gold-300'
                    )}
                  >
                    <span>{link.name}</span>
                    {isActive && (
                      <span className="absolute bottom-0 left-0 w-full h-px bg-zamu-gold-400" />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* ACTION ICONS & CART DRAWER TRIGGER */}
            <div className="flex items-center space-x-2 sm:space-x-3">
              {/* Currency Toggle */}
              <button
                onClick={() => setCurrency(currency === 'KES' ? 'USD' : 'KES')}
                className="hidden sm:inline-flex text-[11px] tracking-wider font-medium text-rose-200/80 hover:text-zamu-gold-300 px-2 py-1 rounded transition-colors"
                title="Switch Currency"
              >
                {currency}
              </button>

              {/* Search Toggle */}
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="text-rose-200 hover:text-zamu-gold-400 transition-colors p-2 rounded-full hover:bg-white/5"
                aria-label="Search Catalog"
              >
                <Search className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              {/* Subtle Owner Portal Link */}
              <Link
                href={pathname.startsWith('/admin') ? '/' : '/admin'}
                onClick={() => setActiveRole(pathname.startsWith('/admin') ? 'customer' : 'owner')}
                className={cn(
                  'hidden md:inline-flex items-center gap-1 text-[11px] uppercase tracking-wider px-2.5 py-1 rounded-full border transition-colors',
                  pathname.startsWith('/admin')
                    ? 'border-amber-400/50 text-amber-300'
                    : 'border-zamu-gold-700/40 text-rose-200/70 hover:text-zamu-gold-300 hover:border-zamu-gold-500/40'
                )}
                title={pathname.startsWith('/admin') ? 'Exit Owner View' : 'Owner Portal'}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{pathname.startsWith('/admin') ? 'Storefront' : 'Owner'}</span>
              </Link>

              {/* Cart Drawer Trigger */}
              <button
                onClick={() => setIsCartOpen(true)}
                className="relative flex items-center gap-1.5 text-zamu-gold-300 hover:text-white px-2.5 py-1.5 rounded-full border border-zamu-gold-500/40 hover:border-zamu-gold-400 text-xs font-medium transition-all"
                aria-label="Open Shopping Bag"
              >
                <ShoppingBag className="w-4 h-4" />
                <span className="hidden sm:inline">Bag</span>
                <span className="text-[11px] font-bold text-zamu-gold-400">({cartCount})</span>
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
                  className="w-full bg-zamu-green-950/90 text-white placeholder-rose-300/50 pl-11 pr-24 py-2.5 rounded-full border border-zamu-gold-500/40 focus:outline-none focus:ring-2 focus:ring-zamu-gold-400 text-sm"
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

            <div className="space-y-1 pt-2 border-t border-rose-800/40">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-md text-sm uppercase tracking-wider text-rose-100 hover:text-zamu-gold-300 hover:bg-white/5"
                >
                  {link.name}
                </Link>
              ))}
            </div>

            <div className="pt-3 border-t border-rose-800/40 flex items-center justify-between text-xs text-rose-200/80">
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
