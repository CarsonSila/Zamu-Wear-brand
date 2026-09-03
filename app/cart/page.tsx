'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  ShoppingBag, 
  Trash2, 
  Plus, 
  Minus, 
  ArrowRight, 
  Truck, 
  ShieldCheck, 
  Scissors, 
  ArrowLeft,
  Crown
} from 'lucide-react';
import { useZamuStore } from '@/lib/store';
import { formatPrice } from '@/lib/utils';

export default function CartPage() {
  const {
    cart,
    currency,
    updateQuantity,
    removeFromCart,
    clearCart,
    getCartSubtotal,
    getDeliveryFee,
    getCartTotal,
    deliveryType,
    setDeliveryType,
  } = useZamuStore();

  const [promoCode, setPromoCode] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState(false);

  const subtotal = getCartSubtotal();
  const deliveryFee = getDeliveryFee();
  const discount = promoApplied ? subtotal * 0.1 : 0; // 10% off VIP promo
  const total = Math.max(0, subtotal + deliveryFee - discount);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (promoCode.trim().toUpperCase() === 'ZAMUROYAL10' || promoCode.trim().toUpperCase() === 'ZAMU10') {
      setPromoApplied(true);
      setPromoError(false);
    } else {
      setPromoError(true);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-2xl mx-auto py-24 px-4 text-center space-y-6">
        <div className="w-20 h-20 rounded-full bg-zamu-green-950 border border-zamu-gold-500/30 flex items-center justify-center mx-auto text-zamu-gold-400">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <h2 className="font-serif text-3xl font-bold text-white">Your Shopping Bag is Empty</h2>
          <p className="text-xs text-emerald-300/80 max-w-sm mx-auto">
            Discover our luxury ready-to-wear collections for women and men, or request a custom-tailored bespoke design.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/shop"
            className="w-full sm:w-auto px-8 py-3.5 bg-gold-gradient text-zamu-green-950 font-bold text-xs uppercase tracking-wider rounded-xl shadow-gold hover:brightness-110"
          >
            Explore Collections
          </Link>
          <Link
            href="/custom-tailoring"
            className="w-full sm:w-auto px-6 py-3.5 bg-zamu-green-900 border border-zamu-gold-800/40 text-xs font-semibold rounded-xl text-emerald-200 hover:text-white flex items-center justify-center gap-2"
          >
            <Scissors className="w-4 h-4 text-zamu-gold-400" />
            <span>Request Bespoke Tailoring</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* HEADER */}
      <div className="flex items-center justify-between pb-6 border-b border-zamu-gold-800/40">
        <div>
          <Link href="/shop" className="text-xs text-emerald-400 hover:text-zamu-gold-300 flex items-center gap-1 mb-1">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Continue Shopping</span>
          </Link>
          <h1 className="font-serif text-3xl font-bold text-white">
            Shopping Bag ({cart.reduce((a, b) => a + b.quantity, 0)})
          </h1>
        </div>

        <button
          onClick={clearCart}
          className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear Bag</span>
        </button>
      </div>

      {/* MAIN CART GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* LEFT: CART ITEMS (7 COLS) */}
        <div className="lg:col-span-7 space-y-4">
          {cart.map((item) => (
            <div
              key={item.id}
              className="bg-zamu-green-950 p-5 rounded-3xl border border-zamu-gold-800/40 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between shadow-luxury"
            >
              <div className="flex gap-4 items-center">
                <div className="relative w-20 h-24 rounded-2xl overflow-hidden bg-black/40 shrink-0 border border-zamu-gold-800/30">
                  <Image src={item.image} alt={item.name} fill className="object-cover" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-white text-sm sm:text-base">{item.name}</h3>
                  <div className="flex items-center gap-2 mt-1 text-xs text-emerald-300">
                    <span className="bg-zamu-green-900 px-2 py-0.5 rounded border border-zamu-gold-800/40">
                      Size: <strong className="text-zamu-gold-300">{item.size}</strong>
                    </span>
                    <span className="bg-zamu-green-900 px-2 py-0.5 rounded border border-zamu-gold-800/40 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color.hex }} />
                      <span>{item.color.name}</span>
                    </span>
                  </div>
                  <span className="font-bold text-zamu-gold-400 text-sm mt-2 block">
                    {formatPrice(item.price, currency)} each
                  </span>
                </div>
              </div>

              {/* Quantity Stepper & Price */}
              <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-zamu-green-900">
                <div className="flex items-center border border-zamu-gold-700/50 rounded-xl bg-zamu-green-900 overflow-hidden text-xs">
                  <button
                    onClick={() => updateQuantity(item.id, -1)}
                    disabled={item.quantity <= 1}
                    className="p-2 text-emerald-300 hover:text-white disabled:opacity-30"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-3 font-bold text-white min-w-[28px] text-center">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => updateQuantity(item.id, 1)}
                    disabled={item.quantity >= item.maxStock}
                    className="p-2 text-emerald-300 hover:text-white disabled:opacity-30"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="text-right">
                  <span className="font-serif font-bold text-zamu-gold-300 text-base block">
                    {formatPrice(item.price * item.quantity, currency)}
                  </span>
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="text-[11px] text-rose-400 hover:text-rose-300 underline mt-1"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* RIGHT: ORDER TOTALS & PROMO (5 COLS) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-zamu-green-950 p-6 sm:p-8 rounded-3xl border border-zamu-gold-600/40 shadow-2xl space-y-6 sticky top-28">
            
            <h3 className="font-serif text-lg font-bold text-white pb-3 border-b border-zamu-gold-800/40">
              Order Summary
            </h3>

            {/* Promo Voucher Form */}
            <form onSubmit={handleApplyPromo} className="space-y-2">
              <label className="block text-xs text-emerald-200">VIP Voucher Code</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. ZAMUROYAL10"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                  className="flex-1 bg-zamu-green-900 text-white uppercase text-xs px-3 py-2 rounded-xl border border-zamu-gold-800/40 font-mono focus:outline-none focus:ring-1 focus:ring-zamu-gold-400"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-zamu-green-900 border border-zamu-gold-500/40 text-zamu-gold-300 text-xs font-semibold rounded-xl hover:bg-zamu-green-800"
                >
                  Apply
                </button>
              </div>
              {promoApplied && (
                <p className="text-[11px] text-emerald-400 font-medium">
                  ✓ 10% Royal VIP discount applied!
                </p>
              )}
              {promoError && (
                <p className="text-[11px] text-rose-400 font-medium">
                  Invalid promo code. Try &ldquo;ZAMUROYAL10&rdquo;.
                </p>
              )}
            </form>

            {/* Totals */}
            <div className="space-y-2 text-xs text-emerald-200 pt-3 border-t border-zamu-gold-900/50">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-white">{formatPrice(subtotal, currency)}</span>
              </div>
              {promoApplied && (
                <div className="flex justify-between text-emerald-400">
                  <span>VIP Discount (10%)</span>
                  <span>-{formatPrice(discount, currency)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Estimated Delivery ({deliveryType})</span>
                <span>
                  {deliveryFee === 0 ? (
                    <span className="text-emerald-300 font-bold uppercase">Free</span>
                  ) : (
                    formatPrice(deliveryFee, currency)
                  )}
                </span>
              </div>
              <div className="flex justify-between text-base font-serif font-bold text-zamu-gold-300 pt-3 border-t border-zamu-gold-800/50">
                <span>Grand Total</span>
                <span className="text-xl text-zamu-gold-400">{formatPrice(total, currency)}</span>
              </div>
            </div>

            {/* Checkout CTA */}
            <Link
              href="/checkout"
              className="w-full py-4 px-6 bg-gold-gradient text-zamu-green-950 font-bold text-xs uppercase tracking-widest rounded-2xl shadow-gold hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <div className="flex items-center justify-center gap-2 text-[11px] text-emerald-400/80 pt-1">
              <ShieldCheck className="w-3.5 h-3.5 text-zamu-gold-400" />
              <span>M-PESA STK Push & Card Protection Verified</span>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
}
