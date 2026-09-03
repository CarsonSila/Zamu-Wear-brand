'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  X, 
  Trash2, 
  Plus, 
  Minus, 
  ShoppingBag, 
  ArrowRight, 
  Truck, 
  ShieldCheck,
  Scissors
} from 'lucide-react';
import { useZamuStore } from '@/lib/store';
import { formatPrice } from '@/lib/utils';

export function CartDrawer() {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    clearCart,
    currency,
    getCartSubtotal,
    getDeliveryFee,
    getCartTotal,
  } = useZamuStore();

  if (!isCartOpen) return null;

  const subtotal = getCartSubtotal();
  const deliveryFee = getDeliveryFee();
  const total = getCartTotal();

  // Free shipping threshold: Ksh 50,000
  const freeShippingThreshold = 50000;
  const amountToFreeShipping = Math.max(0, freeShippingThreshold - subtotal);
  const progressPercent = Math.min(100, (subtotal / freeShippingThreshold) * 100);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={() => setIsCartOpen(false)}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm transition-opacity animate-fadeIn"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-zamu-green-950 text-white shadow-2xl border-l border-zamu-gold-600/30 flex flex-col animate-slideLeft">
          
          {/* DRAWER HEADER */}
          <div className="p-5 border-b border-zamu-gold-800/40 flex items-center justify-between bg-zamu-green-900/60">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-zamu-gold-400" />
              <h2 className="font-serif text-lg font-semibold text-zamu-gold-200">
                Your Shopping Bag ({cart.reduce((a, b) => a + b.quantity, 0)})
              </h2>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              className="text-emerald-400 hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors"
              aria-label="Close Bag"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* FREE SHIPPING PROGRESS BAR */}
          <div className="bg-zamu-green-900/40 px-5 py-3 border-b border-zamu-gold-800/20 text-xs">
            {amountToFreeShipping > 0 ? (
              <p className="text-emerald-200">
                Add <span className="font-bold text-zamu-gold-400">{formatPrice(amountToFreeShipping, currency)}</span> more to qualify for <span className="text-zamu-gold-300 font-semibold">Free Express Courier</span>!
              </p>
            ) : (
              <p className="text-emerald-300 font-semibold flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-zamu-gold-400" />
                <span>You unlocked Free Express Delivery!</span>
              </p>
            )}
            <div className="w-full bg-zamu-green-800/80 rounded-full h-1.5 mt-2 overflow-hidden">
              <div
                className="bg-gold-gradient h-full rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* CART ITEMS LIST */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
                <div className="w-16 h-16 rounded-full bg-zamu-green-900 flex items-center justify-center text-zamu-gold-400/60 border border-zamu-gold-500/30">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <h3 className="font-serif text-lg text-white">Your bag is empty</h3>
                <p className="text-xs text-emerald-300/70 max-w-xs">
                  Explore our luxury ready-to-wear collections or create a custom bespoke design.
                </p>
                <div className="flex flex-col gap-2 w-full pt-2">
                  <Link
                    href="/shop"
                    onClick={() => setIsCartOpen(false)}
                    className="w-full py-2.5 px-4 bg-gold-gradient text-zamu-green-950 font-bold text-xs uppercase tracking-wider rounded-lg shadow-gold hover:brightness-110 text-center"
                  >
                    Browse Collections
                  </Link>
                  <Link
                    href="/custom-tailoring"
                    onClick={() => setIsCartOpen(false)}
                    className="w-full py-2.5 px-4 bg-zamu-green-900 border border-zamu-gold-500/40 text-zamu-gold-300 font-semibold text-xs rounded-lg hover:bg-zamu-green-800 text-center flex items-center justify-center gap-2"
                  >
                    <Scissors className="w-3.5 h-3.5" />
                    <span>Request Custom Tailoring</span>
                  </Link>
                </div>
              </div>
            ) : (
              cart.map((item) => (
                <div
                  key={item.id}
                  className="bg-zamu-green-900/50 border border-zamu-gold-800/30 rounded-xl p-3 flex gap-3 relative group"
                >
                  {/* Thumbnail */}
                  <div className="relative w-20 h-24 rounded-lg overflow-hidden bg-black/40 shrink-0 border border-zamu-gold-700/30">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      className="object-cover"
                    />
                  </div>

                  {/* Info */}
                  <div className="flex-1 flex flex-col justify-between min-w-0">
                    <div>
                      <div className="flex justify-between items-start">
                        <h4 className="text-xs sm:text-sm font-serif font-semibold text-white truncate pr-2">
                          {item.name}
                        </h4>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="text-emerald-500 hover:text-rose-400 p-1 -mt-1 -mr-1 transition-colors"
                          title="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Variant tags */}
                      <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[11px] text-emerald-300">
                        <span className="bg-zamu-green-950/80 px-2 py-0.5 rounded border border-zamu-gold-800/40">
                          Size: <strong className="text-zamu-gold-300">{item.size}</strong>
                        </span>
                        <span className="bg-zamu-green-950/80 px-2 py-0.5 rounded border border-zamu-gold-800/40 flex items-center gap-1">
                          <span
                            className="w-2 h-2 rounded-full border border-white/40"
                            style={{ backgroundColor: item.color.hex }}
                          />
                          <span>{item.color.name}</span>
                        </span>
                      </div>
                    </div>

                    {/* Price & Quantity Controls */}
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-zamu-gold-900/50">
                      <span className="text-xs font-bold text-zamu-gold-400">
                        {formatPrice(item.price * item.quantity, currency)}
                      </span>

                      <div className="flex items-center border border-zamu-gold-700/40 rounded bg-zamu-green-950 text-xs">
                        <button
                          onClick={() => updateQuantity(item.id, -1)}
                          className="px-2 py-1 text-emerald-300 hover:text-white hover:bg-white/10"
                          disabled={item.quantity <= 1}
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2 font-bold text-white min-w-[20px] text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, 1)}
                          className="px-2 py-1 text-emerald-300 hover:text-white hover:bg-white/10"
                          disabled={item.quantity >= item.maxStock}
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* DRAWER FOOTER / TOTALS */}
          {cart.length > 0 && (
            <div className="p-5 border-t border-zamu-gold-700/40 bg-zamu-green-900/70 space-y-3">
              <div className="space-y-1.5 text-xs text-emerald-200">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-white">{formatPrice(subtotal, currency)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5 text-zamu-gold-400" />
                    <span>Estimated Delivery</span>
                  </span>
                  <span>
                    {deliveryFee === 0 ? (
                      <span className="text-emerald-300 font-bold uppercase">Free</span>
                    ) : (
                      formatPrice(deliveryFee, currency)
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-serif font-bold text-zamu-gold-300 pt-2 border-t border-zamu-gold-800/40">
                  <span>Total Due</span>
                  <span className="text-base text-zamu-gold-400">{formatPrice(total, currency)}</span>
                </div>
              </div>

              {/* Checkout Button */}
              <Link
                href="/checkout"
                onClick={() => setIsCartOpen(false)}
                className="w-full py-3 px-4 bg-gold-gradient text-zamu-green-950 font-bold text-xs sm:text-sm uppercase tracking-wider rounded-xl shadow-gold hover:brightness-110 active:scale-[0.99] transition-all flex items-center justify-center gap-2"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <div className="flex items-center justify-center gap-2 text-[11px] text-emerald-400/80 pt-1">
                <ShieldCheck className="w-3.5 h-3.5 text-zamu-gold-400" />
                <span>M-PESA STK Push & Card Protection Verified</span>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
