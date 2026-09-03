'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  Phone, 
  Mail, 
  MapPin, 
  Clock, 
  ShieldCheck, 
  Truck, 
  Scissors, 
  Sparkles,
  MessageCircle
} from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-zamu-green-950 text-emerald-100 border-t border-zamu-gold-600/30 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* TOP VIP HIGHLIGHT GRID */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-12 border-b border-zamu-gold-800/40">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-zamu-green-900 rounded-xl border border-zamu-gold-500/40 text-zamu-gold-400">
              <Scissors className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-white font-serif font-semibold text-base">Bespoke Custom Tailoring</h4>
              <p className="text-xs text-emerald-300/80 mt-1">
                Custom fits made to your exact measurements, fabric choices, and design sketches.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="p-3 bg-zamu-green-900 rounded-xl border border-zamu-gold-500/40 text-zamu-gold-400">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-white font-serif font-semibold text-base">Countrywide Sacco & Courier</h4>
              <p className="text-xs text-emerald-300/80 mt-1">
                Doorstep dispatch in Nairobi & fast Bus Sacco parcel delivery to all major Kenyan towns.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="p-3 bg-zamu-green-900 rounded-xl border border-zamu-gold-500/40 text-zamu-gold-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-white font-serif font-semibold text-base">M-PESA & Card Security</h4>
              <p className="text-xs text-emerald-300/80 mt-1">
                Instant Daraja STK push prompts with automated payment receipts and buyer protection.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="p-3 bg-zamu-green-900 rounded-xl border border-zamu-gold-500/40 text-zamu-gold-400">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-white font-serif font-semibold text-base">Verified Atelier Quality</h4>
              <p className="text-xs text-emerald-300/80 mt-1">
                Premium Italian velvets, Duchess silks, and pure wools finished by master tailors.
              </p>
            </div>
          </div>
        </div>

        {/* MAIN FOOTER CONTENT */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 py-12">
          
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-3">
              <div className="relative w-12 h-12 rounded-lg overflow-hidden border border-zamu-gold-500/50 shadow-gold bg-zamu-green-950 flex items-center justify-center">
                <Image
                  src="/images/logo.jpg"
                  alt="Zamu Wear Luxury Logo"
                  width={48}
                  height={48}
                  className="object-cover w-full h-full"
                />
              </div>
              <div>
                <span className="font-serif text-2xl tracking-[0.2em] font-bold text-transparent bg-clip-text bg-gold-gradient">
                  ZAMU
                </span>
                <span className="block text-[10px] tracking-[0.35em] text-zamu-gold-300 font-light -mt-1 uppercase">
                  W E A R
                </span>
              </div>
            </Link>
            
            <p className="text-sm text-emerald-200/80 leading-relaxed max-w-sm">
              Zamu Wear is Kenya&apos;s premier destination for bespoke tailoring and luxury ready-to-wear couture. We fuse regal African royalty with sharp contemporary silhouettes for women and men who lead.
            </p>

            {/* WhatsApp VIP Concierge Button */}
            <a
              href="https://wa.me/254700000000?text=Hello%20Zamu%20Wear,%20I%20would%20like%20to%20inquire%20about%20a%20garment"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#25D366]/20 border border-[#25D366]/40 text-[#25D366] px-4 py-2 rounded-full text-xs font-semibold hover:bg-[#25D366]/30 transition-all"
            >
              <MessageCircle className="w-4 h-4 text-[#25D366]" />
              <span>Chat with Personal Stylist (WhatsApp)</span>
            </a>
          </div>

          {/* Quick Links */}
          <div>
            <h5 className="font-serif text-white text-sm font-semibold tracking-wider uppercase mb-4 text-zamu-gold-300">
              Collections
            </h5>
            <ul className="space-y-2.5 text-xs text-emerald-200/80">
              <li>
                <Link href="/shop?gender=women" className="hover:text-zamu-gold-400 transition-colors">
                  Women&apos;s Evening Gowns & Suits
                </Link>
              </li>
              <li>
                <Link href="/shop?gender=men" className="hover:text-zamu-gold-400 transition-colors">
                  Men&apos;s Velvet Tuxedos & Blazers
                </Link>
              </li>
              <li>
                <Link href="/shop?category=traditional" className="hover:text-zamu-gold-400 transition-colors">
                  Imperial Agbada & Senator Sets
                </Link>
              </li>
              <li>
                <Link href="/shop?category=sets" className="hover:text-zamu-gold-400 transition-colors">
                  Silk Jacquard Co-ord Sets
                </Link>
              </li>
              <li>
                <Link href="/shop?category=accessories" className="hover:text-zamu-gold-400 transition-colors">
                  Gold Insignia Cufflinks & Accessories
                </Link>
              </li>
            </ul>
          </div>

          {/* Custom Tailoring & Services */}
          <div>
            <h5 className="font-serif text-white text-sm font-semibold tracking-wider uppercase mb-4 text-zamu-gold-300">
              Bespoke Services
            </h5>
            <ul className="space-y-2.5 text-xs text-emerald-200/80">
              <li>
                <Link href="/custom-tailoring" className="hover:text-zamu-gold-400 transition-colors flex items-center gap-1 text-zamu-gold-400 font-medium">
                  <Scissors className="w-3 h-3" />
                  <span>Request Custom Tailoring</span>
                </Link>
              </li>
              <li>
                <Link href="/order-tracking" className="hover:text-zamu-gold-400 transition-colors">
                  Track Order / Tailoring Progress
                </Link>
              </li>
              <li>
                <Link href="/reviews" className="hover:text-zamu-gold-400 transition-colors">
                  Client Reviews & Recommendations
                </Link>
              </li>
              <li>
                <Link href="/custom-tailoring#measurements-guide" className="hover:text-zamu-gold-400 transition-colors">
                  How to Take Your Measurements
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-zamu-gold-400 transition-colors text-amber-300 font-medium">
                  Owner Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Studio Atelier & Logistics */}
          <div>
            <h5 className="font-serif text-white text-sm font-semibold tracking-wider uppercase mb-4 text-zamu-gold-300">
              Atelier & Logistics
            </h5>
            <ul className="space-y-3 text-xs text-emerald-200/80">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-zamu-gold-400 shrink-0 mt-0.5" />
                <span>Zamu Couture Atelier, Westlands & Kilimani, Nairobi, Kenya</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-zamu-gold-400 shrink-0" />
                <span>+254 700 000 000 / +254 712 345 678</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-zamu-gold-400 shrink-0" />
                <span>concierge@zamuwear.co.ke</span>
              </li>
              <li className="flex items-start gap-2">
                <Clock className="w-4 h-4 text-zamu-gold-400 shrink-0 mt-0.5" />
                <span>Mon – Sat: 8:30 AM – 7:00 PM<br />Sunday: By Appointment</span>
              </li>
            </ul>
          </div>

        </div>

        {/* BOTTOM COPYRIGHT & PAYMENT METHODS */}
        <div className="pt-8 mt-8 border-t border-zamu-gold-900/60 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-emerald-400/60">
          <div>
            © {new Date().getFullYear()} ZAMU WEAR. All rights reserved. Crafted with precision for African & global royalty.
          </div>

          {/* Logistics & Payment badges */}
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[11px] text-emerald-300/80">Secure Payments & Shipping:</span>
            <span className="bg-emerald-900/80 text-emerald-200 border border-emerald-700/50 px-2 py-0.5 rounded text-[10px] font-bold">
              M-PESA (Daraja STK)
            </span>
            <span className="bg-emerald-900/80 text-emerald-200 border border-emerald-700/50 px-2 py-0.5 rounded text-[10px] font-bold">
              VISA / Mastercard
            </span>
            <span className="bg-zamu-gold-900/80 text-zamu-gold-300 border border-zamu-gold-700/50 px-2 py-0.5 rounded text-[10px] font-bold">
              Bus Sacco Parcels (EasyCoach, 2NK, Guardian)
            </span>
          </div>
        </div>

      </div>
    </footer>
  );
}
