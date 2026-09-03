'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { 
  Search, 
  Package, 
  Scissors, 
  Truck, 
  CheckCircle2, 
  Clock, 
  MapPin, 
  ShieldCheck, 
  Calendar, 
  Phone, 
  Crown,
  AlertCircle
} from 'lucide-react';
import { Order, CustomTailoringRequest } from '@/lib/types';
import { dataService } from '@/lib/supabaseClient';
import { formatPrice, formatDate, formatDateTime } from '@/lib/utils';
import { useZamuStore } from '@/lib/store';

function OrderTrackingContent() {
  const searchParams = useSearchParams();
  const initialCode = searchParams.get('code') || '';

  const [searchCode, setSearchCode] = useState(initialCode);
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);
  const [tailoringRequest, setTailoringRequest] = useState<CustomTailoringRequest | null>(null);
  const [searched, setSearched] = useState(false);

  const { currency } = useZamuStore();

  const handleSearch = async (codeToSearch: string) => {
    const query = codeToSearch.trim().toUpperCase();
    if (!query) return;

    setLoading(true);
    setSearched(true);
    setOrder(null);
    setTailoringRequest(null);

    try {
      if (query.includes('BESPOKE')) {
        const req = await dataService.getTailoringRequestByNumber(query);
        setTailoringRequest(req);
      } else {
        const ord = await dataService.getOrderByNumber(query);
        if (ord) {
          setOrder(ord);
        } else {
          // Fallback search in tailoring
          const req = await dataService.getTailoringRequestByNumber(query);
          setTailoringRequest(req);
        }
      }
    } catch (err) {
      console.error('Error tracking', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialCode) {
      handleSearch(initialCode);
    }
  }, [initialCode]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* HEADER BANNER */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-zamu-gold-500/10 border border-zamu-gold-500/40 text-zamu-gold-300 text-xs font-semibold">
          <Truck className="w-3.5 h-3.5" />
          <span>Real-time Parcel & Atelier Tracker</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white">
          Track Your Order or Bespoke Garment
        </h1>
        <p className="text-xs sm:text-sm text-emerald-200/80 max-w-md mx-auto">
          Enter your Order Number (e.g. <span className="text-zamu-gold-400 font-mono font-bold">ZW-2026-8801</span>) or Bespoke Code (e.g. <span className="text-zamu-gold-400 font-mono font-bold">ZW-BESPOKE-0104</span>)
        </p>
      </div>

      {/* SEARCH BOX */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSearch(searchCode);
        }}
        className="max-w-xl mx-auto flex gap-2"
      >
        <div className="relative flex-1">
          <input
            type="text"
            required
            placeholder="e.g. ZW-2026-8801 or ZW-BESPOKE-0104"
            value={searchCode}
            onChange={(e) => setSearchCode(e.target.value)}
            className="w-full bg-zamu-green-950 text-white font-mono uppercase text-sm px-4 py-3.5 pl-10 rounded-2xl border border-zamu-gold-500/50 focus:outline-none focus:ring-2 focus:ring-zamu-gold-400 shadow-luxury"
          />
          <Search className="w-4 h-4 text-zamu-gold-400 absolute left-3.5 top-4" />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-3.5 bg-gold-gradient text-zamu-green-950 font-bold text-xs uppercase tracking-wider rounded-2xl shadow-gold hover:brightness-110 disabled:opacity-50"
        >
          {loading ? 'Searching...' : 'Track'}
        </button>
      </form>

      {/* RESULT SECTION */}
      {loading ? (
        <div className="p-12 text-center text-zamu-gold-400 font-serif">
          Fetching tracking records from Atelier Dispatch...
        </div>
      ) : order ? (
        /* READY-TO-WEAR ORDER DETAILS */
        <div className="bg-zamu-green-950 p-6 sm:p-8 rounded-3xl border border-zamu-gold-600/40 space-y-6 shadow-2xl animate-scaleUp">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zamu-gold-800/40">
            <div>
              <span className="text-[10px] uppercase tracking-widest text-emerald-400 font-bold">Ready-to-Wear Order</span>
              <h2 className="font-serif text-2xl font-bold text-white mt-0.5">
                Order <span className="font-mono text-zamu-gold-400">{order.order_number}</span>
              </h2>
              <p className="text-xs text-emerald-300/70">Placed on {formatDateTime(order.created_at)}</p>
            </div>

            <div className="text-right">
              <span className="text-[10px] uppercase text-emerald-400/80 block">Payment Status</span>
              <span className="inline-block bg-emerald-900/80 text-emerald-200 border border-emerald-500/40 text-xs font-bold px-3 py-1 rounded-full uppercase">
                {order.payment_status} ({order.payment_method})
              </span>
            </div>
          </div>

          {/* PROGRESS PIPELINE */}
          <div className="py-4">
            <h4 className="text-xs font-bold text-zamu-gold-300 uppercase tracking-wider mb-4">
              Fulfillment & Delivery Progress:
            </h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-zamu-green-900/80 border border-emerald-500 text-emerald-200 space-y-1">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <p className="font-bold text-white">1. Order Confirmed</p>
                <p className="text-[10px] text-emerald-400/70">M-PESA: {order.mpesa_code || 'Verified'}</p>
              </div>

              <div className={`p-3.5 rounded-2xl border text-xs space-y-1 ${
                ['processing', 'dispatched_sacco', 'dispatched_courier', 'delivered'].includes(order.order_status)
                  ? 'bg-zamu-green-900/80 border-emerald-500 text-emerald-200'
                  : 'bg-zamu-green-950/40 border-zamu-gold-900/40 text-emerald-400/50'
              }`}>
                <Clock className="w-4 h-4 text-zamu-gold-400" />
                <p className="font-bold text-white">2. Atelier Steaming</p>
                <p className="text-[10px]">Quality check & luxury boxing</p>
              </div>

              <div className={`p-3.5 rounded-2xl border text-xs space-y-1 ${
                ['dispatched_sacco', 'dispatched_courier', 'delivered'].includes(order.order_status)
                  ? 'bg-zamu-green-900/80 border-emerald-500 text-emerald-200'
                  : 'bg-zamu-green-950/40 border-zamu-gold-900/40 text-emerald-400/50'
              }`}>
                <Truck className="w-4 h-4 text-zamu-gold-400" />
                <p className="font-bold text-white">3. Dispatched</p>
                <p className="text-[10px]">
                  {order.delivery_type === 'sacco' ? order.bus_sacco : 'Courier Delivery'}
                </p>
              </div>

              <div className={`p-3.5 rounded-2xl border text-xs space-y-1 ${
                order.order_status === 'delivered'
                  ? 'bg-emerald-900/80 border-emerald-400 text-emerald-200'
                  : 'bg-zamu-green-950/40 border-zamu-gold-900/40 text-emerald-400/50'
              }`}>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <p className="font-bold text-white">4. Delivered</p>
                <p className="text-[10px]">Received by client</p>
              </div>
            </div>
          </div>

          {/* DISPATCH NOTES / WAYBILL */}
          {order.dispatch_notes && (
            <div className="p-4 rounded-2xl bg-zamu-green-900/60 border border-zamu-gold-500/40 text-xs space-y-1">
              <strong className="text-zamu-gold-300 block">Atelier Dispatch Notes:</strong>
              <p className="text-emerald-100">{order.dispatch_notes}</p>
            </div>
          )}

          {/* DELIVERY & RECIPIENT INFO */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-zamu-green-900/40 p-4 rounded-2xl border border-zamu-gold-800/30">
            <div>
              <span className="text-emerald-400 block uppercase text-[10px]">Recipient</span>
              <p className="font-bold text-white">{order.customer_name}</p>
              <p className="text-emerald-300">{order.phone} | {order.email}</p>
            </div>

            <div>
              <span className="text-emerald-400 block uppercase text-[10px]">Destination / Sacco Details</span>
              {order.delivery_type === 'sacco' ? (
                <p className="text-white">
                  <strong>{order.bus_sacco}</strong> to <strong>{order.destination_town}</strong><br />
                  <span className="text-zamu-gold-300 font-mono">Collection National ID: {order.recipient_id}</span>
                </p>
              ) : order.delivery_type === 'courier' ? (
                <p className="text-white">{order.street_address}, {order.county_city}</p>
              ) : (
                <p className="text-white">Zamu Wear Studio Atelier (Nairobi)</p>
              )}
            </div>
          </div>

          {/* ITEMS LIST */}
          <div className="space-y-3 pt-2">
            <h4 className="text-xs font-bold text-zamu-gold-300 uppercase tracking-wider">Garments in Order:</h4>
            {order.items.map((item) => (
              <div key={item.id} className="flex gap-3 text-xs bg-zamu-green-900/50 p-3 rounded-xl border border-zamu-gold-800/30">
                <div className="relative w-12 h-14 rounded-lg overflow-hidden bg-black/40 shrink-0">
                  <Image src={item.image} alt={item.name} fill className="object-cover" />
                </div>
                <div className="flex-1">
                  <h5 className="font-serif font-bold text-white">{item.name}</h5>
                  <p className="text-emerald-300 text-[11px]">
                    Size: {item.size} | Color: {item.color.name} | Qty: {item.quantity}
                  </p>
                </div>
                <span className="font-bold text-zamu-gold-400">
                  {formatPrice(item.price * item.quantity, currency)}
                </span>
              </div>
            ))}
          </div>

        </div>
      ) : tailoringRequest ? (
        /* BESPOKE CUSTOM TAILORING REQUEST DETAILS */
        <div className="bg-zamu-green-950 p-6 sm:p-8 rounded-3xl border border-zamu-gold-600/40 space-y-6 shadow-2xl animate-scaleUp">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zamu-gold-800/40">
            <div>
              <span className="text-[10px] uppercase tracking-widest text-zamu-gold-400 font-bold">Bespoke Custom Tailoring</span>
              <h2 className="font-serif text-2xl font-bold text-white mt-0.5">
                Request <span className="font-mono text-zamu-gold-400">{tailoringRequest.request_number}</span>
              </h2>
              <p className="text-xs text-emerald-300/70">Submitted on {formatDateTime(tailoringRequest.created_at)}</p>
            </div>

            <div className="text-right">
              <span className="text-[10px] uppercase text-emerald-400/80 block">Current Stage</span>
              <span className="inline-block bg-zamu-gold-500/20 text-zamu-gold-300 border border-zamu-gold-500/50 text-xs font-bold px-3 py-1 rounded-full uppercase">
                {tailoringRequest.status.replace(/_/g, ' ')}
              </span>
            </div>
          </div>

          {/* TAILORING PROGRESS PIPELINE */}
          <div className="py-4">
            <h4 className="text-xs font-bold text-zamu-gold-300 uppercase tracking-wider mb-4">
              Atelier Production Pipeline:
            </h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 text-xs">
              <div className="p-3 rounded-2xl bg-zamu-green-900 border border-emerald-500 text-emerald-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 mb-1" />
                <p className="font-bold text-white">1. Design Review</p>
                <p className="text-[10px]">Measurements analyzed</p>
              </div>

              <div className={`p-3 rounded-2xl border ${
                ['fabric_sourced', 'cutting_and_tailoring', 'fitting_ready', 'completed'].includes(tailoringRequest.status)
                  ? 'bg-zamu-green-900 border-emerald-500 text-emerald-200'
                  : 'bg-zamu-green-950/40 border-zamu-gold-900/40 text-emerald-400/50'
              }`}>
                <Clock className="w-4 h-4 text-zamu-gold-400 mb-1" />
                <p className="font-bold text-white">2. Fabric Sourced</p>
                <p className="text-[10px]">Luxury textiles cut</p>
              </div>

              <div className={`p-3 rounded-2xl border ${
                ['cutting_and_tailoring', 'fitting_ready', 'completed'].includes(tailoringRequest.status)
                  ? 'bg-zamu-green-900 border-emerald-500 text-emerald-200'
                  : 'bg-zamu-green-950/40 border-zamu-gold-900/40 text-emerald-400/50'
              }`}>
                <Scissors className="w-4 h-4 text-zamu-gold-400 mb-1" />
                <p className="font-bold text-white">3. Master Tailoring</p>
                <p className="text-[10px]">Hand-stitched</p>
              </div>

              <div className={`p-3 rounded-2xl border ${
                ['fitting_ready', 'completed'].includes(tailoringRequest.status)
                  ? 'bg-zamu-green-900 border-emerald-500 text-emerald-200'
                  : 'bg-zamu-green-950/40 border-zamu-gold-900/40 text-emerald-400/50'
              }`}>
                <Crown className="w-4 h-4 text-zamu-gold-400 mb-1" />
                <p className="font-bold text-white">4. Fitting Ready</p>
                <p className="text-[10px]">Studio session</p>
              </div>

              <div className={`p-3 rounded-2xl border ${
                tailoringRequest.status === 'completed'
                  ? 'bg-emerald-900/80 border-emerald-400 text-emerald-200'
                  : 'bg-zamu-green-950/40 border-zamu-gold-900/40 text-emerald-400/50'
              }`}>
                <Truck className="w-4 h-4 text-emerald-400 mb-1" />
                <p className="font-bold text-white">5. Dispatched</p>
                <p className="text-[10px]">Courier / Sacco</p>
              </div>
            </div>
          </div>

          {/* ADMIN NOTES / QUOTE */}
          {tailoringRequest.quoted_price && (
            <div className="p-4 rounded-2xl bg-zamu-gold-500/10 border border-zamu-gold-500/40 flex items-center justify-between text-xs">
              <div>
                <span className="text-emerald-300 block">Atelier Quoted Price:</span>
                <span className="font-serif font-bold text-zamu-gold-400 text-lg">
                  {formatPrice(tailoringRequest.quoted_price, currency)}
                </span>
              </div>
              <span className="text-emerald-300/80 text-[11px] text-right">
                {tailoringRequest.admin_notes || 'Price confirmed by Head Master Tailor'}
              </span>
            </div>
          )}

          {/* DESIGN DETAILS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-zamu-green-900/40 p-4 rounded-2xl border border-zamu-gold-800/30">
            <div>
              <span className="text-emerald-400 block uppercase text-[10px]">Garment Specifications</span>
              <p className="font-bold text-white">{tailoringRequest.garment_type}</p>
              <p className="text-emerald-300">Fabric: {tailoringRequest.fabric_type}</p>
              <p className="text-emerald-300">Color: {tailoringRequest.color_preference}</p>
            </div>

            <div>
              <span className="text-emerald-400 block uppercase text-[10px]">Occasion & Fitting</span>
              <p className="text-white">
                Occasion Date: <strong>{formatDate(tailoringRequest.occasion_date)}</strong>
              </p>
              <p className="text-zamu-gold-300">
                Fitting: {tailoringRequest.measurements.studio_fitting ? 'Studio Fitting (Nairobi)' : 'Custom Measurements'}
              </p>
            </div>
          </div>

          {/* REFERENCE SKETCHES */}
          {tailoringRequest.reference_images.length > 0 && (
            <div className="space-y-2">
              <span className="text-xs font-bold text-zamu-gold-300 uppercase tracking-wider">
                Submitted Reference Images / Sketches:
              </span>
              <div className="flex gap-3 overflow-x-auto">
                {tailoringRequest.reference_images.map((img, i) => (
                  <div key={i} className="relative w-24 h-28 rounded-xl overflow-hidden border border-zamu-gold-700/50 bg-black/40 shrink-0">
                    <Image src={img} alt="Reference" fill className="object-cover" />
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      ) : searched ? (
        <div className="p-8 rounded-3xl bg-zamu-green-950 border border-zamu-gold-800/40 text-center space-y-3 max-w-md mx-auto">
          <AlertCircle className="w-10 h-10 text-amber-400 mx-auto" />
          <h3 className="font-serif text-lg font-bold text-white">No Record Found</h3>
          <p className="text-xs text-emerald-300/70">
            We couldn&apos;t find an active order or bespoke request matching &quot;{searchCode}&quot;. Please verify the code or contact our WhatsApp concierge.
          </p>
        </div>
      ) : null}

    </div>
  );
}

export default function OrderTrackingPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-zamu-gold-400 font-serif">Loading Tracker...</div>}>
      <OrderTrackingContent />
    </Suspense>
  );
}
