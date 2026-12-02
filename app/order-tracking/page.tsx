'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Image from 'next/image';
import { 
  Search, 
  Scissors, 
  Truck, 
  CheckCircle2, 
  Clock, 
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
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-zamu-gold-100 border border-zamu-gold-500/40 text-zamu-green-900 text-xs font-semibold">
          <Truck className="w-3.5 h-3.5 text-zamu-gold-600" />
          <span>Real-time Parcel &amp; Atelier Tracker</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-zamu-green-900">
          Track Your Order or Bespoke Garment
        </h1>
        <p className="text-xs sm:text-sm text-zamu-charcoal-700 max-w-md mx-auto">
          Enter your Order Number (e.g. <span className="text-zamu-green-900 font-mono font-bold">ZW-2026-8801</span>) or Bespoke Code (e.g. <span className="text-zamu-green-900 font-mono font-bold">ZW-BESPOKE-0104</span>)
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
            className="w-full bg-[#FFFDF9] text-zamu-green-900 font-mono uppercase text-sm px-4 py-3.5 pl-10 rounded-full border border-zamu-gold-500/45 focus:outline-none focus:ring-2 focus:ring-zamu-gold-500 shadow-sm"
          />
          <Search className="w-4 h-4 text-zamu-gold-600 absolute left-3.5 top-4" />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-7 py-3.5 bg-zamu-green-900 text-[#FAF4E8] hover:bg-zamu-green-800 border border-zamu-gold-500/50 font-bold text-xs uppercase tracking-wider rounded-full disabled:opacity-50"
        >
          {loading ? 'Searching...' : 'Track'}
        </button>
      </form>

      {/* RESULT SECTION */}
      {loading ? (
        <div className="p-12 text-center text-zamu-green-900 font-serif">
          Fetching tracking records from Atelier Dispatch...
        </div>
      ) : order ? (
        <div className="bg-[#FFFDF9] p-6 sm:p-8 rounded-3xl border border-zamu-gold-500/40 space-y-6 shadow-luxury animate-scaleUp">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zamu-gold-500/25">
            <div>
              <span className="text-[10px] uppercase tracking-widest text-zamu-gold-700 font-bold">Ready-to-Wear Order</span>
              <h2 className="font-serif text-2xl font-bold text-zamu-green-900 mt-0.5">
                Order <span className="font-mono text-zamu-gold-700">{order.order_number}</span>
              </h2>
              <p className="text-xs text-zamu-charcoal-700">Placed on {formatDateTime(order.created_at)}</p>
            </div>

            <div className="text-right">
              <span className="text-[10px] uppercase text-zamu-charcoal-700 block">Payment Status</span>
              <span className="inline-block bg-zamu-green-100 text-zamu-green-900 border border-zamu-green-700/30 text-xs font-bold px-3 py-1 rounded-full uppercase">
                {order.payment_status} ({order.payment_method})
              </span>
            </div>
          </div>

          <div className="py-4">
            <h4 className="text-xs font-bold text-zamu-green-900 uppercase tracking-wider mb-4">
              Fulfillment &amp; Delivery Progress:
            </h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-zamu-green-900 text-[#FAF4E8] border border-zamu-gold-500/50 space-y-1">
                <CheckCircle2 className="w-4 h-4 text-zamu-gold-300" />
                <p className="font-bold">1. Order Confirmed</p>
                <p className="text-[10px] text-zamu-green-100/80">M-PESA: {order.mpesa_code || 'Verified'}</p>
              </div>

              <div className={`p-3.5 rounded-2xl border text-xs space-y-1 ${
                ['processing', 'dispatched_sacco', 'dispatched_courier', 'delivered'].includes(order.order_status)
                  ? 'bg-zamu-green-900 text-[#FAF4E8] border-zamu-gold-500/50'
                  : 'bg-[#FAF4E8] border-zamu-gold-500/25 text-zamu-charcoal-700/60'
              }`}>
                <Clock className="w-4 h-4 text-zamu-gold-400" />
                <p className="font-bold">2. Atelier Steaming</p>
                <p className="text-[10px]">Quality check &amp; luxury boxing</p>
              </div>

              <div className={`p-3.5 rounded-2xl border text-xs space-y-1 ${
                ['dispatched_sacco', 'dispatched_courier', 'delivered'].includes(order.order_status)
                  ? 'bg-zamu-green-900 text-[#FAF4E8] border-zamu-gold-500/50'
                  : 'bg-[#FAF4E8] border-zamu-gold-500/25 text-zamu-charcoal-700/60'
              }`}>
                <Truck className="w-4 h-4 text-zamu-gold-400" />
                <p className="font-bold">3. Dispatched</p>
                <p className="text-[10px]">
                  {order.delivery_type === 'sacco' ? order.bus_sacco : 'Courier Delivery'}
                </p>
              </div>

              <div className={`p-3.5 rounded-2xl border text-xs space-y-1 ${
                order.order_status === 'delivered'
                  ? 'bg-zamu-green-900 text-[#FAF4E8] border-zamu-gold-400'
                  : 'bg-[#FAF4E8] border-zamu-gold-500/25 text-zamu-charcoal-700/60'
              }`}>
                <CheckCircle2 className="w-4 h-4 text-zamu-gold-400" />
                <p className="font-bold">4. Delivered</p>
                <p className="text-[10px]">Received by client</p>
              </div>
            </div>
          </div>

          {order.dispatch_notes && (
            <div className="p-4 rounded-2xl bg-zamu-cream-100 border border-zamu-gold-500/35 text-xs space-y-1">
              <strong className="text-zamu-green-900 block">Atelier Dispatch Notes:</strong>
              <p className="text-zamu-charcoal-800">{order.dispatch_notes}</p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-zamu-cream-100 p-4 rounded-2xl border border-zamu-gold-500/25">
            <div>
              <span className="text-zamu-gold-700 font-semibold block uppercase text-[10px]">Recipient</span>
              <p className="font-bold text-zamu-green-900">{order.customer_name}</p>
              <p className="text-zamu-charcoal-700">{order.phone} | {order.email}</p>
            </div>

            <div>
              <span className="text-zamu-gold-700 font-semibold block uppercase text-[10px]">Destination / Sacco Details</span>
              {order.delivery_type === 'sacco' ? (
                <p className="text-zamu-green-900">
                  <strong>{order.bus_sacco}</strong> to <strong>{order.destination_town}</strong><br />
                  <span className="text-zamu-gold-700 font-mono font-semibold">Collection National ID: {order.recipient_id}</span>
                </p>
              ) : order.delivery_type === 'courier' ? (
                <p className="text-zamu-green-900">{order.street_address}, {order.county_city}</p>
              ) : (
                <p className="text-zamu-green-900">Zamu Wear Studio Atelier (Nairobi)</p>
              )}
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <h4 className="text-xs font-bold text-zamu-green-900 uppercase tracking-wider">Garments in Order:</h4>
            {order.items.map((item) => (
              <div key={item.id} className="flex gap-3 text-xs bg-[#FAF4E8] p-3 rounded-xl border border-zamu-gold-500/25">
                <div className="relative w-12 h-14 rounded-lg overflow-hidden bg-zamu-cream-200 shrink-0">
                  <Image src={item.image} alt={item.name} fill className="object-cover" />
                </div>
                <div className="flex-1">
                  <h5 className="font-serif font-bold text-zamu-green-900">{item.name}</h5>
                  <p className="text-zamu-charcoal-700 text-[11px]">
                    Size: {item.size} | Color: {item.color.name} | Qty: {item.quantity}
                  </p>
                </div>
                <span className="font-bold text-zamu-gold-700">
                  {formatPrice(item.price * item.quantity, currency)}
                </span>
              </div>
            ))}
          </div>

        </div>
      ) : tailoringRequest ? (
        <div className="bg-[#FFFDF9] p-6 sm:p-8 rounded-3xl border border-zamu-gold-500/40 space-y-6 shadow-luxury animate-scaleUp">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zamu-gold-500/25">
            <div>
              <span className="text-[10px] uppercase tracking-widest text-zamu-gold-700 font-bold">Bespoke Custom Tailoring</span>
              <h2 className="font-serif text-2xl font-bold text-zamu-green-900 mt-0.5">
                Request <span className="font-mono text-zamu-gold-700">{tailoringRequest.request_number}</span>
              </h2>
              <p className="text-xs text-zamu-charcoal-700">Submitted on {formatDateTime(tailoringRequest.created_at)}</p>
            </div>

            <div className="text-right">
              <span className="text-[10px] uppercase text-zamu-charcoal-700 block">Current Stage</span>
              <span className="inline-block bg-zamu-gold-100 text-zamu-green-900 border border-zamu-gold-500/40 text-xs font-bold px-3 py-1 rounded-full uppercase">
                {tailoringRequest.status.replace(/_/g, ' ')}
              </span>
            </div>
          </div>

          <div className="py-4">
            <h4 className="text-xs font-bold text-zamu-green-900 uppercase tracking-wider mb-4">
              Atelier Production Pipeline:
            </h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 text-xs">
              <div className="p-3 rounded-2xl bg-zamu-green-900 text-[#FAF4E8] border border-zamu-gold-500/50">
                <CheckCircle2 className="w-4 h-4 text-zamu-gold-300 mb-1" />
                <p className="font-bold">1. Design Review</p>
                <p className="text-[10px] text-zamu-green-100/80">Measurements analyzed</p>
              </div>

              <div className={`p-3 rounded-2xl border ${
                ['fabric_sourced', 'cutting_and_tailoring', 'fitting_ready', 'completed'].includes(tailoringRequest.status)
                  ? 'bg-zamu-green-900 text-[#FAF4E8] border-zamu-gold-500/50'
                  : 'bg-[#FAF4E8] border-zamu-gold-500/25 text-zamu-charcoal-700/60'
              }`}>
                <Clock className="w-4 h-4 text-zamu-gold-400 mb-1" />
                <p className="font-bold">2. Fabric Sourced</p>
                <p className="text-[10px]">Luxury textiles cut</p>
              </div>

              <div className={`p-3 rounded-2xl border ${
                ['cutting_and_tailoring', 'fitting_ready', 'completed'].includes(tailoringRequest.status)
                  ? 'bg-zamu-green-900 text-[#FAF4E8] border-zamu-gold-500/50'
                  : 'bg-[#FAF4E8] border-zamu-gold-500/25 text-zamu-charcoal-700/60'
              }`}>
                <Scissors className="w-4 h-4 text-zamu-gold-400 mb-1" />
                <p className="font-bold">3. Master Tailoring</p>
                <p className="text-[10px]">Hand-stitched</p>
              </div>

              <div className={`p-3 rounded-2xl border ${
                ['fitting_ready', 'completed'].includes(tailoringRequest.status)
                  ? 'bg-zamu-green-900 text-[#FAF4E8] border-zamu-gold-500/50'
                  : 'bg-[#FAF4E8] border-zamu-gold-500/25 text-zamu-charcoal-700/60'
              }`}>
                <Crown className="w-4 h-4 text-zamu-gold-400 mb-1" />
                <p className="font-bold">4. Fitting Ready</p>
                <p className="text-[10px]">Studio session</p>
              </div>

              <div className={`p-3 rounded-2xl border ${
                tailoringRequest.status === 'completed'
                  ? 'bg-zamu-green-900 text-[#FAF4E8] border-zamu-gold-400'
                  : 'bg-[#FAF4E8] border-zamu-gold-500/25 text-zamu-charcoal-700/60'
              }`}>
                <Truck className="w-4 h-4 text-zamu-gold-400 mb-1" />
                <p className="font-bold">5. Dispatched</p>
                <p className="text-[10px]">Courier / Sacco</p>
              </div>
            </div>
          </div>

          {tailoringRequest.quoted_price && (
            <div className="p-4 rounded-2xl bg-zamu-gold-100/70 border border-zamu-gold-500/40 flex items-center justify-between text-xs">
              <div>
                <span className="text-zamu-charcoal-700 block">Atelier Quoted Price:</span>
                <span className="font-serif font-bold text-zamu-green-900 text-lg">
                  {formatPrice(tailoringRequest.quoted_price, currency)}
                </span>
              </div>
              <span className="text-zamu-charcoal-800 text-[11px] text-right">
                {tailoringRequest.admin_notes || 'Price confirmed by Head Master Tailor'}
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-zamu-cream-100 p-4 rounded-2xl border border-zamu-gold-500/25">
            <div>
              <span className="text-zamu-gold-700 font-semibold block uppercase text-[10px]">Garment Specifications</span>
              <p className="font-bold text-zamu-green-900">{tailoringRequest.garment_type}</p>
              <p className="text-zamu-charcoal-700">Fabric: {tailoringRequest.fabric_type}</p>
              <p className="text-zamu-charcoal-700">Color: {tailoringRequest.color_preference}</p>
            </div>

            <div>
              <span className="text-zamu-gold-700 font-semibold block uppercase text-[10px]">Occasion &amp; Fitting</span>
              <p className="text-zamu-green-900">
                Occasion Date: <strong>{formatDate(tailoringRequest.occasion_date)}</strong>
              </p>
              <p className="text-zamu-gold-700 font-semibold">
                Fitting: {tailoringRequest.measurements.studio_fitting ? 'Studio Fitting (Nairobi)' : 'Custom Measurements'}
              </p>
            </div>
          </div>

          {tailoringRequest.reference_images.length > 0 && (
            <div className="space-y-2">
              <span className="text-xs font-bold text-zamu-green-900 uppercase tracking-wider">
                Submitted Reference Images / Sketches:
              </span>
              <div className="flex gap-3 overflow-x-auto">
                {tailoringRequest.reference_images.map((img, i) => (
                  <div key={i} className="relative w-24 h-28 rounded-xl overflow-hidden border border-zamu-gold-500/35 bg-zamu-cream-200 shrink-0">
                    <Image src={img} alt="Reference" fill className="object-cover" />
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      ) : searched ? (
        <div className="p-8 rounded-3xl bg-[#FFFDF9] border border-zamu-gold-500/35 text-center space-y-3 max-w-md mx-auto shadow-luxury">
          <AlertCircle className="w-10 h-10 text-zamu-gold-600 mx-auto" />
          <h3 className="font-serif text-lg font-bold text-zamu-green-900">No Record Found</h3>
          <p className="text-xs text-zamu-charcoal-700">
            We couldn&apos;t find an active order or bespoke request matching &quot;{searchCode}&quot;. Please verify the code or contact our WhatsApp concierge.
          </p>
        </div>
      ) : null}

    </div>
  );
}

export default function OrderTrackingPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-zamu-green-900 font-serif">Loading Tracker...</div>}>
      <OrderTrackingContent />
    </Suspense>
  );
}
