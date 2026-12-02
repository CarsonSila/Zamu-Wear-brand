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
      <header className="sticky top-0 z-40 bg-[#FAF4E8]/95 backdrop-blur-md border-b border-zamu-gold-500/30 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-18">
            
            {/* Mobile menu trigger */}
            <div className="flex items-center lg:hidden">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="text-zamu-green-900 hover:text-zamu-gold-700 p-2 rounded-md focus:outline-none"
                aria-label="Toggle Navigation Menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>

            {/* BRAND LOGO */}
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="relative w-10 h-10 rounded-lg overflow-hidden border border-zamu-gold-500/60 bg-zamu-green-950 flex items-center justify-center shadow-sm">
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
                <span className="font-serif text-lg sm:text-xl tracking-[0.22em] font-bold text-zamu-green-900">
                  ZAMU
                </span>
                <span className="text-[9px] tracking-[0.35em] text-zamu-gold-700 font-semibold -mt-1 uppercase">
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
                      'text-xs tracking-[0.18em] uppercase transition-colors py-1 relative font-semibold',
                      isActive
                        ? 'text-zamu-green-900'
                        : 'text-zamu-charcoal-700 hover:text-zamu-green-900'
                    )}
                  >
                    <span>{link.name}</span>
                    {isActive && (
                      <span className="absolute bottom-0 left-0 w-full h-[1.5px] bg-zamu-gold-500" />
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
                className="hidden sm:inline-flex text-[11px] tracking-wider font-semibold text-zamu-charcoal-700 hover:text-zamu-green-900 px-2 py-1 rounded transition-colors"
                title="Switch Currency"
              >
                {currency}
              </button>

              {/* Search Toggle */}
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="text-zamu-green-900 hover:text-zamu-gold-700 transition-colors p-2 rounded-full hover:bg-zamu-cream-200"
                aria-label="Search Catalog"
              >
                <Search className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              {/* Subtle Owner Portal Link */}
              <Link
                href={pathname.startsWith('/admin') ? '/' : '/admin'}
                onClick={() => setActiveRole(pathname.startsWith('/admin') ? 'customer' : 'owner')}
                className={cn(
                  'hidden md:inline-flex items-center gap-1 text-[11px] uppercase tracking-wider px-2.5 py-1 rounded-full border transition-colors font-semibold',
                  pathname.startsWith('/admin')
                    ? 'bg-zamu-gold-100 border-zamu-gold-600 text-zamu-gold-800'
                    : 'border-zamu-gold-500/40 text-zamu-green-900 hover:border-zamu-gold-600 hover:bg-zamu-cream-200'
                )}
                title={pathname.startsWith('/admin') ? 'Exit Owner View' : 'Owner Portal'}
              >
                <ShieldCheck className="w-3.5 h-3.5 text-zamu-gold-600" />
                <span>{pathname.startsWith('/admin') ? 'Storefront' : 'Owner'}</span>
              </Link>

              {/* Cart Drawer Trigger */}
              <button
                onClick={() => setIsCartOpen(true)}
                className="relative flex items-center gap-1.5 bg-zamu-green-900 text-[#FAF4E8] hover:bg-zamu-green-800 px-3.5 py-1.5 rounded-full border border-zamu-gold-500/50 text-xs font-semibold transition-all shadow-sm"
                aria-label="Open Shopping Bag"
              >
                <ShoppingBag className="w-4 h-4 text-zamu-gold-300" />
                <span className="hidden sm:inline">Bag</span>
                <span className="text-[11px] font-bold text-zamu-gold-300">({cartCount})</span>
              </button>
            </div>
          </div>

          {/* SEARCH BAR EXPANSION */}
          {searchOpen && (
            <div className="py-3 pb-4 border-t border-zamu-gold-500/20 animate-fadeIn">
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
                  className="w-full bg-[#FFFDF9] text-zamu-green-900 placeholder-zamu-charcoal-700/50 pl-11 pr-24 py-2.5 rounded-full border border-zamu-gold-500/40 focus:outline-none focus:ring-2 focus:ring-zamu-gold-500 text-sm"
                  autoFocus
                />
                <Search className="w-4 h-4 text-zamu-gold-600 absolute left-4 top-3.5" />
                <button
                  type="submit"
                  className="absolute right-2 top-1.5 bg-zamu-green-900 text-[#FAF4E8] text-xs font-bold px-4 py-1.5 rounded-full hover:bg-zamu-green-800 transition-colors"
                >
                  Search
                </button>
              </form>
            </div>
          )}
        </div>

        {/* MOBILE NAVIGATION DRAWER */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#FAF4E8] border-b border-zamu-gold-500/30 px-4 pt-3 pb-6 space-y-3 shadow-lg">
            <div className="grid grid-cols-2 gap-2 pb-2">
              <Link
                href="/shop?gender=women"
                onClick={() => setMobileMenuOpen(false)}
                className="bg-[#FFFDF9] p-3 rounded-lg border border-zamu-gold-500/30 text-center text-zamu-green-900 font-serif text-sm font-semibold hover:border-zamu-gold-500"
              >
                Women&apos;s Haute
              </Link>
              <Link
                href="/shop?gender=men"
                onClick={() => setMobileMenuOpen(false)}
                className="bg-[#FFFDF9] p-3 rounded-lg border border-zamu-gold-500/30 text-center text-zamu-green-900 font-serif text-sm font-semibold hover:border-zamu-gold-500"
              >
                Men&apos;s Tailored
              </Link>
            </div>

            <Link
              href="/custom-tailoring"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between p-3 rounded-lg bg-zamu-green-900 text-[#FAF4E8] border border-zamu-gold-500/50 font-medium text-sm"
            >
              <div className="flex items-center gap-2">
                <Scissors className="w-4 h-4 text-zamu-gold-300" />
                <span>Request Custom Tailoring</span>
              </div>
              <span className="text-xs bg-zamu-gold-400 text-zamu-green-950 font-bold px-2 py-0.5 rounded">Bespoke</span>
            </Link>

            <div className="space-y-1 pt-2 border-t border-zamu-gold-500/20">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-md text-sm uppercase tracking-wider text-zamu-green-900 hover:bg-zamu-cream-200 font-medium"
                >
                  {link.name}
                </Link>
              ))}
            </div>

            <div className="pt-3 border-t border-zamu-gold-500/20 flex items-center justify-between text-xs text-zamu-charcoal-700">
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-1.5 text-zamu-green-900 font-semibold"
              >
                <ShieldCheck className="w-4 h-4 text-zamu-gold-600" />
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
