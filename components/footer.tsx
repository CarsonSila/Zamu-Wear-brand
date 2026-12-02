'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  Phone, 
  Mail, 
  MapPin, 
  Instagram,
  MessageCircle
} from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-zamu-green-950 text-[#FAF4E8] border-t-2 border-zamu-gold-500/40 pt-12 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* MAIN FOOTER CONTENT */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pb-10">
          
          {/* Brand Column */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-3">
              <div className="relative w-10 h-10 rounded-lg overflow-hidden border border-zamu-gold-500/50 bg-zamu-green-950 flex items-center justify-center">
                <Image
                  src="/images/logo.jpg"
                  alt="Zamu Wear Logo"
                  width={40}
                  height={40}
                  className="object-cover w-full h-full"
                />
              </div>
              <div>
                <span className="font-serif text-xl tracking-[0.2em] font-bold text-transparent bg-clip-text bg-gold-gradient">
                  ZAMU
                </span>
                <span className="block text-[9px] tracking-[0.35em] text-zamu-gold-300 font-light -mt-1 uppercase">
                  WEAR
                </span>
              </div>
            </Link>
            
            <p className="text-xs text-zamu-green-100/80 leading-relaxed max-w-xs">
              Luxury ready-to-wear and bespoke tailoring for women and men. Crafted in Nairobi with nationwide delivery.
            </p>

            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://www.instagram.com/zamu_wear"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border border-zamu-gold-400/40 text-zamu-gold-300 px-3 py-1.5 rounded-full text-xs hover:border-zamu-gold-300 hover:text-white transition-colors"
              >
                <Instagram className="w-3.5 h-3.5" />
                <span>@zamu_wear</span>
              </a>
              <a
                href="https://wa.me/254700000000?text=Hello%20Zamu%20Wear,%20I%20would%20like%20to%20inquire%20about%20an%20outfit"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border border-[#25D366]/40 text-[#5CE68D] px-3 py-1.5 rounded-full text-xs hover:bg-[#25D366]/10 transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Shop & Services */}
          <div className="grid grid-cols-2 gap-6 text-xs text-zamu-green-100/80">
            <div>
              <h5 className="font-serif text-sm font-semibold tracking-wider uppercase mb-3 text-zamu-gold-300">
                Shop
              </h5>
              <ul className="space-y-2">
                <li><Link href="/shop" className="hover:text-zamu-gold-300 transition-colors">All Collections</Link></li>
                <li><Link href="/shop?gender=women" className="hover:text-zamu-gold-300 transition-colors">Women</Link></li>
                <li><Link href="/shop?gender=men" className="hover:text-zamu-gold-300 transition-colors">Men</Link></li>
                <li><Link href="/custom-tailoring" className="hover:text-zamu-gold-300 transition-colors">Custom Tailoring</Link></li>
              </ul>
            </div>

            <div>
              <h5 className="font-serif text-sm font-semibold tracking-wider uppercase mb-3 text-zamu-gold-300">
                Client Care
              </h5>
              <ul className="space-y-2">
                <li><Link href="/order-tracking" className="hover:text-zamu-gold-300 transition-colors">Track Order</Link></li>
                <li><Link href="/reviews" className="hover:text-zamu-gold-300 transition-colors">Client Reviews</Link></li>
                <li><Link href="/cart" className="hover:text-zamu-gold-300 transition-colors">Shopping Bag</Link></li>
                <li><Link href="/admin" className="hover:text-zamu-gold-300 transition-colors text-zamu-gold-300">Owner Portal</Link></li>
              </ul>
            </div>
          </div>

          {/* Contact */}
          <div>
            <h5 className="font-serif text-sm font-semibold tracking-wider uppercase mb-3 text-zamu-gold-300">
              Contact
            </h5>
            <ul className="space-y-2.5 text-xs text-zamu-green-100/80">
              <li className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-zamu-gold-400 shrink-0 mt-0.5" />
                <span>Nairobi, Kenya</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-zamu-gold-400 shrink-0" />
                <span>+254 700 000 000</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-zamu-gold-400 shrink-0" />
                <span>concierge@zamuwear.co.ke</span>
              </li>
            </ul>
          </div>

        </div>

        {/* BOTTOM COPYRIGHT */}
        <div className="pt-6 border-t border-zamu-gold-500/20 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-zamu-green-100/60">
          <span>© {new Date().getFullYear()} ZAMU WEAR. All rights reserved.</span>
          <span>M-PESA • Visa / Mastercard • Courier &amp; Bus Sacco Delivery</span>
        </div>

      </div>
    </footer>
  );
}
