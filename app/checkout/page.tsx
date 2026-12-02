'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  ShieldCheck, 
  Truck, 
  CreditCard, 
  PhoneCall, 
  ShoppingBag, 
  MapPin, 
  ArrowLeft,
  Building,
  Check
} from 'lucide-react';
import { useZamuStore } from '@/lib/store';
import { dataService } from '@/lib/supabaseClient';
import { POPULAR_SACCOS } from '@/lib/initial-data';
import { PaymentMethodType } from '@/lib/types';
import { formatPrice, generateOrderNumber } from '@/lib/utils';
import { MpesaModal } from '@/components/mpesa-modal';
import confetti from 'canvas-confetti';

export default function CheckoutPage() {
  const {
    cart,
    currency,
    clearCart,
    getCartSubtotal,
    getDeliveryFee,
    getCartTotal,
    deliveryType,
    setDeliveryType,
  } = useZamuStore();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('+254');

  const [countyCity, setCountyCity] = useState('Nairobi');
  const [streetAddress, setStreetAddress] = useState('');
  const [busSacco, setBusSacco] = useState(POPULAR_SACCOS[0]);
  const [destinationTown, setDestinationTown] = useState('');
  const [recipientId, setRecipientId] = useState('');

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('mpesa_stk');
  const [mpesaModalOpen, setMpesaModalOpen] = useState(false);
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [placedOrderNumber, setPlacedOrderNumber] = useState<string | null>(null);

  const subtotal = getCartSubtotal();
  const deliveryFee = getDeliveryFee();
  const total = getCartTotal();

  if (cart.length === 0 && !placedOrderNumber) {
    return (
      <div className="max-w-2xl mx-auto py-24 px-4 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-[#FFFDF9] border border-zamu-gold-500/35 flex items-center justify-center mx-auto text-zamu-gold-600 shadow-luxury">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h2 className="font-serif text-2xl font-bold text-zamu-green-900">Your Shopping Bag is Empty</h2>
        <p className="text-xs text-zamu-charcoal-700">
          Add luxury garments to your bag before proceeding to checkout.
        </p>
        <Link
          href="/shop"
          className="inline-block px-8 py-3 bg-zamu-green-900 text-[#FAF4E8] font-bold text-xs uppercase tracking-wider rounded-full hover:bg-zamu-green-800"
        >
          Explore Collections
        </Link>
      </div>
    );
  }

  const executeOrderCreation = async (mpesaCode?: string) => {
    setIsPlacingOrder(true);
    const orderNumber = generateOrderNumber();

    try {
      await dataService.createOrder({
        order_number: orderNumber,
        customer_name: `${firstName} ${lastName}`.trim(),
        email: email.trim(),
        phone: phone.trim(),
        delivery_type: deliveryType,
        county_city: deliveryType === 'courier' ? countyCity : undefined,
        street_address: deliveryType === 'courier' ? streetAddress : undefined,
        bus_sacco: deliveryType === 'sacco' ? busSacco : undefined,
        destination_town: deliveryType === 'sacco' ? destinationTown : undefined,
        recipient_id: deliveryType === 'sacco' ? recipientId : undefined,
        items: cart,
        subtotal,
        delivery_fee: deliveryFee,
        total_amount: total,
        payment_method: paymentMethod,
        payment_status: paymentMethod === 'cash_pickup' ? 'pending' : 'paid',
        mpesa_code: mpesaCode || (paymentMethod === 'card' ? 'CARD-AUTH-99' : undefined),
        order_status: 'confirmed',
        dispatch_notes:
          deliveryType === 'sacco'
            ? `Ready for ${busSacco} dispatch to ${destinationTown}. Recipient ID: ${recipientId}`
            : deliveryType === 'courier'
            ? `Express courier delivery to ${streetAddress}, ${countyCity}`
            : 'Customer will collect at Nairobi Atelier',
      });

      setPlacedOrderNumber(orderNumber);
      clearCart();
      confetti({
        particleCount: 150,
        spread: 90,
        origin: { y: 0.6 },
        colors: ['#C89D3C', '#0C2919', '#E5C97B', '#FAF4E8'],
      });
    } catch (err) {
      console.error('Failed to create order', err);
      alert('An error occurred during order checkout. Please try again.');
    } finally {
      setIsPlacingOrder(false);
    }
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!firstName.trim() || !lastName.trim() || !phone.trim() || !email.trim()) {
      alert('Please fill in your contact information.');
      return;
    }

    if (deliveryType === 'courier' && !streetAddress.trim()) {
      alert('Please provide your street address for courier delivery.');
      return;
    }

    if (deliveryType === 'sacco' && (!destinationTown.trim() || !recipientId.trim())) {
      alert('Please provide destination town and recipient National ID for Bus Sacco parcel collection.');
      return;
    }

    if (paymentMethod === 'mpesa_stk') {
      setMpesaModalOpen(true);
    } else {
      executeOrderCreation();
    }
  };

  const handleMpesaSuccess = (mpesaCode: string) => {
    setMpesaModalOpen(false);
    executeOrderCreation(mpesaCode);
  };

  if (placedOrderNumber) {
    return (
      <div className="max-w-2xl mx-auto py-16 px-4 text-center space-y-6 animate-scaleUp">
        <div className="w-20 h-20 rounded-full bg-zamu-green-900 border-2 border-zamu-gold-400 flex items-center justify-center mx-auto text-zamu-gold-300 shadow-gold">
          <Check className="w-10 h-10 stroke-[3]" />
        </div>

        <div className="space-y-2">
          <span className="text-xs uppercase tracking-[0.25em] text-zamu-gold-700 font-bold">
            Order Confirmed &amp; Paid
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-zamu-green-900">
            Thank You for Shopping Zamu Wear
          </h2>
          <p className="text-xs sm:text-sm text-zamu-charcoal-700 max-w-md mx-auto">
            Your order has been recorded. Our packaging team is preparing your luxury garments in our signature keepsake boxes.
          </p>
        </div>

        <div className="bg-[#FFFDF9] p-6 rounded-3xl border border-zamu-gold-500/40 text-left space-y-3 shadow-luxury">
          <div className="flex justify-between items-center text-xs pb-3 border-b border-zamu-gold-500/20">
            <span className="text-zamu-charcoal-700">Order Number:</span>
            <span className="font-mono font-bold text-zamu-green-900 text-sm">{placedOrderNumber}</span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-zamu-charcoal-700">Recipient:</span>
            <span className="text-zamu-green-900 font-semibold">{firstName} {lastName} ({phone})</span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-zamu-charcoal-700">Delivery Method:</span>
            <span className="text-zamu-green-900 font-semibold">
              {deliveryType === 'sacco'
                ? `Bus Sacco Parcel (${busSacco} to ${destinationTown})`
                : deliveryType === 'courier'
                ? `Express Courier (${streetAddress}, ${countyCity})`
                : 'Studio Atelier Pickup (Nairobi)'}
            </span>
          </div>
          <div className="flex justify-between items-center text-xs pt-2 border-t border-zamu-gold-500/20">
            <span className="text-zamu-charcoal-700">Total Paid:</span>
            <span className="font-serif font-bold text-zamu-gold-700 text-base">{formatPrice(total, currency)}</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
          <Link
            href={`/order-tracking?code=${placedOrderNumber}`}
            className="w-full sm:w-auto px-8 py-3.5 bg-zamu-green-900 text-[#FAF4E8] hover:bg-zamu-green-800 border border-zamu-gold-500/50 font-bold text-xs uppercase tracking-wider rounded-full"
          >
            Track Order Status
          </Link>
          <Link
            href="/shop"
            className="w-full sm:w-auto px-6 py-3.5 bg-[#FFFDF9] border border-zamu-gold-500/40 text-xs font-semibold rounded-full text-zamu-green-900 hover:bg-zamu-cream-200"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-zamu-gold-500/30">
        <div>
          <Link href="/shop" className="text-xs text-zamu-charcoal-700 hover:text-zamu-green-900 flex items-center gap-1 mb-1">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Shopping</span>
          </Link>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-zamu-green-900">
            Secure Checkout &amp; Billing
          </h1>
        </div>

        <div className="flex items-center gap-2 text-xs text-zamu-green-900 bg-[#FFFDF9] px-3.5 py-1.5 rounded-full border border-zamu-gold-500/35 shadow-sm self-start">
          <ShieldCheck className="w-4 h-4 text-zamu-gold-600" />
          <span className="font-medium">256-Bit SSL Encryption</span>
        </div>
      </div>

      {/* CHECKOUT FORM & SUMMARY GRID */}
      <form onSubmit={handleCheckoutSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* LEFT COLUMN (7 COLS) */}
        <div className="lg:col-span-7 space-y-8">
          
          {/* 1. CUSTOMER CONTACT DETAILS */}
          <div className="bg-[#FFFDF9] p-6 rounded-3xl border border-zamu-gold-500/30 space-y-4 shadow-luxury">
            <div className="flex items-center gap-2 pb-2 border-b border-zamu-gold-500/20">
              <span className="w-6 h-6 rounded-full bg-zamu-green-900 text-[#FAF4E8] text-xs font-bold flex items-center justify-center">
                1
              </span>
              <h3 className="font-serif text-base font-bold text-zamu-green-900">Customer Contact Details</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-zamu-green-900 mb-1 font-semibold">First Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Carson"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full bg-[#FAF4E8] text-zamu-green-900 px-3 py-2.5 rounded-xl border border-zamu-gold-500/35 focus:outline-none focus:ring-1 focus:ring-zamu-gold-500"
                />
              </div>

              <div>
                <label className="block text-zamu-green-900 mb-1 font-semibold">Last Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sila"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full bg-[#FAF4E8] text-zamu-green-900 px-3 py-2.5 rounded-xl border border-zamu-gold-500/35 focus:outline-none focus:ring-1 focus:ring-zamu-gold-500"
                />
              </div>

              <div>
                <label className="block text-zamu-green-900 mb-1 font-semibold">M-PESA / WhatsApp Phone Number *</label>
                <input
                  type="tel"
                  required
                  placeholder="e.g. 0712345678 or +254712345678"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-[#FAF4E8] text-zamu-green-900 px-3 py-2.5 rounded-xl border border-zamu-gold-500/35 focus:outline-none focus:ring-1 focus:ring-zamu-gold-500"
                />
              </div>

              <div>
                <label className="block text-zamu-green-900 mb-1 font-semibold">Email Address (for Receipt) *</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. carson@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#FAF4E8] text-zamu-green-900 px-3 py-2.5 rounded-xl border border-zamu-gold-500/35 focus:outline-none focus:ring-1 focus:ring-zamu-gold-500"
                />
              </div>
            </div>
          </div>

          {/* 2. DELIVERY METHOD */}
          <div className="bg-[#FFFDF9] p-6 rounded-3xl border border-zamu-gold-500/30 space-y-4 shadow-luxury">
            <div className="flex items-center gap-2 pb-2 border-b border-zamu-gold-500/20">
              <span className="w-6 h-6 rounded-full bg-zamu-green-900 text-[#FAF4E8] text-xs font-bold flex items-center justify-center">
                2
              </span>
              <h3 className="font-serif text-base font-bold text-zamu-green-900">Delivery &amp; Logistics Method</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setDeliveryType('courier')}
                className={`p-4 rounded-2xl border text-left transition-all space-y-1.5 ${
                  deliveryType === 'courier'
                    ? 'bg-zamu-green-900 text-[#FAF4E8] border-zamu-gold-500 shadow-sm'
                    : 'bg-[#FAF4E8] text-zamu-green-900 border-zamu-gold-500/30 hover:border-zamu-gold-500'
                }`}
              >
                <Truck className={`w-5 h-5 ${deliveryType === 'courier' ? 'text-zamu-gold-300' : 'text-zamu-gold-600'}`} />
                <h4 className="font-serif text-xs font-bold">Standard Courier</h4>
                <p className={`text-[11px] ${deliveryType === 'courier' ? 'text-zamu-green-100/80' : 'text-zamu-charcoal-700'}`}>
                  Doorstep delivery to home/office
                </p>
                <span className={`text-[10px] font-bold block ${deliveryType === 'courier' ? 'text-zamu-gold-300' : 'text-zamu-gold-700'}`}>
                  Ksh 400 (Free &gt;50k)
                </span>
              </button>

              <button
                type="button"
                onClick={() => setDeliveryType('sacco')}
                className={`p-4 rounded-2xl border text-left transition-all space-y-1.5 ${
                  deliveryType === 'sacco'
                    ? 'bg-zamu-green-900 text-[#FAF4E8] border-zamu-gold-500 shadow-sm'
                    : 'bg-[#FAF4E8] text-zamu-green-900 border-zamu-gold-500/30 hover:border-zamu-gold-500'
                }`}
              >
                <Building className={`w-5 h-5 ${deliveryType === 'sacco' ? 'text-zamu-gold-300' : 'text-zamu-gold-600'}`} />
                <h4 className="font-serif text-xs font-bold">Bus Sacco Parcel</h4>
                <p className={`text-[11px] ${deliveryType === 'sacco' ? 'text-zamu-green-100/80' : 'text-zamu-charcoal-700'}`}>
                  EasyCoach, 2NK, Guardian, etc.
                </p>
                <span className={`text-[10px] font-bold block ${deliveryType === 'sacco' ? 'text-zamu-gold-300' : 'text-zamu-gold-700'}`}>
                  Ksh 500 Flat Rate
                </span>
              </button>

              <button
                type="button"
                onClick={() => setDeliveryType('pickup')}
                className={`p-4 rounded-2xl border text-left transition-all space-y-1.5 ${
                  deliveryType === 'pickup'
                    ? 'bg-zamu-green-900 text-[#FAF4E8] border-zamu-gold-500 shadow-sm'
                    : 'bg-[#FAF4E8] text-zamu-green-900 border-zamu-gold-500/30 hover:border-zamu-gold-500'
                }`}
              >
                <MapPin className={`w-5 h-5 ${deliveryType === 'pickup' ? 'text-zamu-gold-300' : 'text-zamu-gold-600'}`} />
                <h4 className="font-serif text-xs font-bold">Studio Pickup</h4>
                <p className={`text-[11px] ${deliveryType === 'pickup' ? 'text-zamu-green-100/80' : 'text-zamu-charcoal-700'}`}>
                  Zamu Atelier, Nairobi
                </p>
                <span className={`text-[10px] font-bold block uppercase ${deliveryType === 'pickup' ? 'text-zamu-gold-300' : 'text-zamu-green-700'}`}>
                  Free
                </span>
              </button>
            </div>

            {deliveryType === 'courier' && (
              <div className="pt-2 space-y-3 text-xs animate-fadeIn">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-zamu-green-900 mb-1 font-semibold">City / County *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Nairobi / Mombasa / Nakuru"
                      value={countyCity}
                      onChange={(e) => setCountyCity(e.target.value)}
                      className="w-full bg-[#FAF4E8] text-zamu-green-900 px-3 py-2.5 rounded-xl border border-zamu-gold-500/35 focus:outline-none focus:ring-1 focus:ring-zamu-gold-500"
                    />
                  </div>

                  <div>
                    <label className="block text-zamu-green-900 mb-1 font-semibold">Street Address &amp; Apartment / House No. *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Westlands, Rhapta Road, Apt 4B"
                      value={streetAddress}
                      onChange={(e) => setStreetAddress(e.target.value)}
                      className="w-full bg-[#FAF4E8] text-zamu-green-900 px-3 py-2.5 rounded-xl border border-zamu-gold-500/35 focus:outline-none focus:ring-1 focus:ring-zamu-gold-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {deliveryType === 'sacco' && (
              <div className="pt-2 space-y-3 text-xs animate-fadeIn bg-zamu-cream-100 p-4 rounded-2xl border border-zamu-gold-500/30">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-zamu-green-900 mb-1 font-semibold">Select Bus Sacco *</label>
                    <select
                      value={busSacco}
                      onChange={(e) => setBusSacco(e.target.value)}
                      className="w-full bg-[#FFFDF9] text-zamu-green-900 px-3 py-2.5 rounded-xl border border-zamu-gold-500/35 focus:outline-none focus:ring-1 focus:ring-zamu-gold-500"
                    >
                      {POPULAR_SACCOS.map((sacco) => (
                        <option key={sacco} value={sacco}>{sacco}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-zamu-green-900 mb-1 font-semibold">Destination Town &amp; Stage *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Kisumu Main Stage"
                      value={destinationTown}
                      onChange={(e) => setDestinationTown(e.target.value)}
                      className="w-full bg-[#FFFDF9] text-zamu-green-900 px-3 py-2.5 rounded-xl border border-zamu-gold-500/35 focus:outline-none focus:ring-1 focus:ring-zamu-gold-500"
                    />
                  </div>

                  <div>
                    <label className="block text-zamu-green-900 mb-1 font-semibold">Recipient National ID No. *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 32489102"
                      value={recipientId}
                      onChange={(e) => setRecipientId(e.target.value)}
                      className="w-full bg-[#FFFDF9] text-zamu-green-900 px-3 py-2.5 rounded-xl border border-zamu-gold-500/35 focus:outline-none focus:ring-1 focus:ring-zamu-gold-500"
                    />
                  </div>
                </div>
                <p className="text-[11px] text-zamu-charcoal-700 italic">
                  Note: Your parcel will be booked at the Sacco counter. You will receive an SMS waybill tracking number to pick it up with your National ID.
                </p>
              </div>
            )}

            {deliveryType === 'pickup' && (
              <div className="pt-2 text-xs text-zamu-charcoal-800 bg-zamu-cream-100 p-4 rounded-2xl border border-zamu-gold-500/30 animate-fadeIn">
                <strong className="text-zamu-green-900 block mb-1">Zamu Wear Atelier Collection:</strong>
                <span>Open Mon–Sat 8:30 AM to 7:00 PM. We will notify you by WhatsApp as soon as your garment is steamed and boxed for pickup.</span>
              </div>
            )}
          </div>

          {/* 3. PAYMENT GATEWAY */}
          <div className="bg-[#FFFDF9] p-6 rounded-3xl border border-zamu-gold-500/30 space-y-4 shadow-luxury">
            <div className="flex items-center gap-2 pb-2 border-b border-zamu-gold-500/20">
              <span className="w-6 h-6 rounded-full bg-zamu-green-900 text-[#FAF4E8] text-xs font-bold flex items-center justify-center">
                3
              </span>
              <h3 className="font-serif text-base font-bold text-zamu-green-900">Payment Method</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod('mpesa_stk')}
                className={`p-4 rounded-2xl border text-left transition-all space-y-1.5 ${
                  paymentMethod === 'mpesa_stk'
                    ? 'bg-zamu-green-900 text-[#FAF4E8] border-zamu-gold-500 shadow-sm'
                    : 'bg-[#FAF4E8] text-zamu-green-900 border-zamu-gold-500/30 hover:border-zamu-gold-500'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="w-6 h-6 rounded bg-[#00A859] text-white flex items-center justify-center font-bold text-xs">
                    M
                  </div>
                  <span className="text-[10px] uppercase font-bold text-[#00A859] bg-[#00A859]/15 px-2 py-0.5 rounded">
                    STK Push Prompt
                  </span>
                </div>
                <h4 className="font-serif text-xs font-bold">Lipa na M-PESA STK</h4>
                <p className={`text-[11px] ${paymentMethod === 'mpesa_stk' ? 'text-zamu-green-100/80' : 'text-zamu-charcoal-700'}`}>
                  Instant prompt on your phone
                </p>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('card')}
                className={`p-4 rounded-2xl border text-left transition-all space-y-1.5 ${
                  paymentMethod === 'card'
                    ? 'bg-zamu-green-900 text-[#FAF4E8] border-zamu-gold-500 shadow-sm'
                    : 'bg-[#FAF4E8] text-zamu-green-900 border-zamu-gold-500/30 hover:border-zamu-gold-500'
                }`}
              >
                <CreditCard className={`w-6 h-6 ${paymentMethod === 'card' ? 'text-zamu-gold-300' : 'text-zamu-gold-600'}`} />
                <h4 className="font-serif text-xs font-bold">Credit / Debit Card</h4>
                <p className={`text-[11px] ${paymentMethod === 'card' ? 'text-zamu-green-100/80' : 'text-zamu-charcoal-700'}`}>
                  Visa, Mastercard, Amex
                </p>
              </button>
            </div>

            {paymentMethod === 'card' && (
              <div className="pt-2 space-y-3 text-xs bg-zamu-cream-100 p-4 rounded-2xl border border-zamu-gold-500/30 animate-fadeIn">
                <div>
                  <label className="block text-zamu-green-900 mb-1 font-semibold">Card Number</label>
                  <input
                    type="text"
                    required
                    placeholder="4111 2222 3333 4444"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className="w-full bg-[#FFFDF9] text-zamu-green-900 font-mono px-3 py-2 rounded-xl border border-zamu-gold-500/35"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-zamu-green-900 mb-1 font-semibold">Expiry (MM/YY)</label>
                    <input
                      type="text"
                      required
                      placeholder="12/28"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      className="w-full bg-[#FFFDF9] text-zamu-green-900 font-mono px-3 py-2 rounded-xl border border-zamu-gold-500/35"
                    />
                  </div>
                  <div>
                    <label className="block text-zamu-green-900 mb-1 font-semibold">CVV</label>
                    <input
                      type="password"
                      required
                      maxLength={4}
                      placeholder="123"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      className="w-full bg-[#FFFDF9] text-zamu-green-900 font-mono px-3 py-2 rounded-xl border border-zamu-gold-500/35"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

        </div>

        {/* RIGHT COLUMN (5 COLS) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#FFFDF9] p-6 rounded-3xl border border-zamu-gold-500/40 shadow-luxury space-y-6 sticky top-28">
            
            <div className="flex items-center justify-between pb-3 border-b border-zamu-gold-500/25">
              <h3 className="font-serif text-lg font-bold text-zamu-green-900">Order Summary</h3>
              <span className="text-xs text-zamu-gold-700 font-bold">{cart.length} item(s)</span>
            </div>

            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div key={item.id} className="flex gap-3 text-xs pb-3 border-b border-zamu-gold-500/15">
                  <div className="relative w-14 h-16 rounded-lg overflow-hidden bg-zamu-cream-200 shrink-0 border border-zamu-gold-500/25">
                    <Image src={item.image} alt={item.name} fill className="object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-serif font-bold text-zamu-green-900 truncate">{item.name}</h4>
                    <p className="text-[11px] text-zamu-charcoal-700">
                      Size: <strong className="text-zamu-green-900">{item.size}</strong> | Color: {item.color.name}
                    </p>
                    <p className="text-[11px] text-zamu-charcoal-700/80">Qty: {item.quantity}</p>
                  </div>
                  <span className="font-bold text-zamu-gold-700 shrink-0">
                    {formatPrice(item.price * item.quantity, currency)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-xs text-zamu-charcoal-700 pt-2">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-zamu-green-900">{formatPrice(subtotal, currency)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Fee ({deliveryType})</span>
                <span>
                  {deliveryFee === 0 ? (
                    <span className="text-zamu-green-700 font-bold uppercase">Free</span>
                  ) : (
                    formatPrice(deliveryFee, currency)
                  )}
                </span>
              </div>
              <div className="flex justify-between text-base font-serif font-bold text-zamu-green-900 pt-3 border-t border-zamu-gold-500/30">
                <span>Total Amount</span>
                <span className="text-lg text-zamu-gold-700">{formatPrice(total, currency)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isPlacingOrder}
              className="w-full py-4 px-6 bg-zamu-green-900 text-[#FAF4E8] hover:bg-zamu-green-800 border border-zamu-gold-500/50 font-bold text-xs sm:text-sm uppercase tracking-widest rounded-full shadow-sm active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isPlacingOrder ? (
                <span>Processing Order...</span>
              ) : paymentMethod === 'mpesa_stk' ? (
                <>
                  <PhoneCall className="w-4 h-4 text-zamu-gold-300" />
                  <span>Pay with M-PESA STK ({formatPrice(total, currency)})</span>
                </>
              ) : (
                <>
                  <CreditCard className="w-4 h-4 text-zamu-gold-300" />
                  <span>Authorize Payment ({formatPrice(total, currency)})</span>
                </>
              )}
            </button>

            <div className="flex items-center justify-center gap-2 text-[11px] text-zamu-charcoal-700 pt-1">
              <ShieldCheck className="w-3.5 h-3.5 text-zamu-gold-600" />
              <span>Instant order confirmation &amp; tracking link generated</span>
            </div>

          </div>
        </div>

      </form>

      <MpesaModal
        isOpen={mpesaModalOpen}
        onClose={() => setMpesaModalOpen(false)}
        phone={phone}
        amount={total}
        onSuccess={handleMpesaSuccess}
      />

    </div>
  );
}
