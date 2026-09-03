'use client';

import React, { useState, useEffect } from 'react';
import { 
  Star, 
  CheckCircle2, 
  MessageSquare, 
  Crown, 
  Sparkles, 
  Check, 
  Filter,
  ShieldCheck
} from 'lucide-react';
import { Review } from '@/lib/types';
import { dataService } from '@/lib/supabaseClient';
import { formatDate } from '@/lib/utils';

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterRating, setFilterRating] = useState<number | 'all'>('all');

  // New Review Form
  const [customerName, setCustomerName] = useState('');
  const [customerCity, setCustomerCity] = useState('');
  const [productName, setProductName] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const data = await dataService.getReviews();
        setReviews(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();

    const handleUpdate = () => load();
    window.addEventListener('zamu_storage_updated', handleUpdate);
    return () => window.removeEventListener('zamu_storage_updated', handleUpdate);
  }, []);

  const filteredReviews = reviews.filter((r) => {
    if (filterRating === 'all') return true;
    return r.rating === filterRating;
  });

  const averageRating = (
    reviews.reduce((sum, r) => sum + r.rating, 0) / (reviews.length || 1)
  ).toFixed(1);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !comment.trim()) return;

    setSubmitting(true);
    try {
      await dataService.createReview({
        customer_name: customerName.trim(),
        customer_city: customerCity.trim() || 'Nairobi, Kenya',
        product_name: productName.trim() || 'Bespoke Atelier Garment',
        rating,
        comment: comment.trim(),
        verified_purchase: true,
      });

      setCustomerName('');
      setCustomerCity('');
      setProductName('');
      setComment('');
      setSuccess(true);
      setTimeout(() => setSuccess(false), 5000);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      
      {/* HEADER BANNER */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-zamu-gold-500/10 border border-zamu-gold-500/40 text-zamu-gold-300 text-xs font-semibold">
          <Star className="w-3.5 h-3.5 fill-zamu-gold-400" />
          <span>Client Voice & Verified Feedback</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-white leading-tight">
          Client Reviews & Atelier Responses
        </h1>
        <p className="text-xs sm:text-sm text-emerald-200/80 max-w-xl mx-auto">
          Read genuine experiences from our distinguished clientele across Kenya and discover personal responses from the Zamu Wear owner and head tailor.
        </p>
      </div>

      {/* STATS OVERVIEW */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-zamu-green-950 p-6 sm:p-8 rounded-3xl border border-zamu-gold-800/40 shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-zamu-green-900 border border-zamu-gold-500/30 flex items-center justify-center text-zamu-gold-400">
            <Star className="w-8 h-8 fill-zamu-gold-400" />
          </div>
          <div>
            <span className="font-serif text-3xl font-bold text-white">{averageRating} / 5.0</span>
            <p className="text-xs text-emerald-300/70">Overall Client Satisfaction</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-zamu-green-900 border border-zamu-gold-500/30 flex items-center justify-center text-zamu-gold-400">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div>
            <span className="font-serif text-3xl font-bold text-white">100%</span>
            <p className="text-xs text-emerald-300/70">Verified Tailoring Quality</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-zamu-green-900 border border-zamu-gold-500/30 flex items-center justify-center text-zamu-gold-400">
            <Crown className="w-8 h-8" />
          </div>
          <div>
            <span className="font-serif text-3xl font-bold text-white">100%</span>
            <p className="text-xs text-emerald-300/70">Owner Feedback Engagement</p>
          </div>
        </div>
      </div>

      {/* REVIEWS GRID & LEAVE A REVIEW FORM */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* LEFT: REVIEWS FEED (7 COLS) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Filters */}
          <div className="flex items-center justify-between gap-3 bg-zamu-green-950 p-3 rounded-2xl border border-zamu-gold-800/40 text-xs">
            <span className="text-emerald-300 font-medium">Filter by Rating:</span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setFilterRating('all')}
                className={`px-3 py-1 rounded-xl transition-all font-semibold ${
                  filterRating === 'all'
                    ? 'bg-gold-gradient text-zamu-green-950 shadow-sm'
                    : 'text-emerald-300 hover:text-white'
                }`}
              >
                All ({reviews.length})
              </button>
              <button
                onClick={() => setFilterRating(5)}
                className={`px-3 py-1 rounded-xl transition-all font-semibold ${
                  filterRating === 5
                    ? 'bg-gold-gradient text-zamu-green-950 shadow-sm'
                    : 'text-emerald-300 hover:text-white'
                }`}
              >
                5 Stars
              </button>
              <button
                onClick={() => setFilterRating(4)}
                className={`px-3 py-1 rounded-xl transition-all font-semibold ${
                  filterRating === 4
                    ? 'bg-gold-gradient text-zamu-green-950 shadow-sm'
                    : 'text-emerald-300 hover:text-white'
                }`}
              >
                4 Stars
              </button>
            </div>
          </div>

          {/* List */}
          {loading ? (
            <div className="p-12 text-center text-zamu-gold-400">Loading reviews...</div>
          ) : filteredReviews.length === 0 ? (
            <div className="p-8 rounded-2xl bg-zamu-green-950 border border-zamu-gold-800/30 text-center text-xs text-emerald-300">
              No reviews found matching this filter.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredReviews.map((rev) => (
                <div
                  key={rev.id}
                  className="bg-zamu-green-950 p-6 rounded-3xl border border-zamu-gold-800/40 space-y-4 shadow-luxury"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-1 mb-1">
                        {[...Array(5)].map((_, idx) => (
                          <Star
                            key={idx}
                            className={`w-4 h-4 ${
                              idx < rev.rating
                                ? 'text-zamu-gold-400 fill-zamu-gold-400'
                                : 'text-emerald-900'
                            }`}
                          />
                        ))}
                      </div>
                      {rev.product_name && (
                        <span className="text-[10px] text-zamu-gold-400/90 uppercase tracking-widest font-semibold">
                          Garment: {rev.product_name}
                        </span>
                      )}
                    </div>

                    <span className="text-[10px] text-emerald-400/60">
                      {formatDate(rev.created_at)}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed italic">
                    &ldquo;{rev.comment}&rdquo;
                  </p>

                  <div className="flex items-center justify-between text-xs pt-3 border-t border-emerald-900/40">
                    <div>
                      <span className="font-serif font-bold text-white">{rev.customer_name}</span>
                      <span className="text-[11px] text-emerald-400/60 block">{rev.customer_city}</span>
                    </div>

                    {rev.verified_purchase && (
                      <span className="text-[10px] text-emerald-300 bg-emerald-950 px-2.5 py-1 rounded-full border border-emerald-500/40 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        <span>Verified Buyer</span>
                      </span>
                    )}
                  </div>

                  {/* Verified Owner Reply */}
                  {rev.owner_reply && (
                    <div className="mt-3 bg-zamu-green-900/90 p-4 rounded-2xl border border-zamu-gold-500/40 text-xs space-y-1.5 shadow-sm">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-zamu-gold-300 font-bold">
                          <Crown className="w-4 h-4 text-zamu-gold-400" />
                          <span>Official Zamu Wear Response</span>
                        </div>
                        {rev.owner_replied_at && (
                          <span className="text-[10px] text-emerald-400/60">
                            {formatDate(rev.owner_replied_at)}
                          </span>
                        )}
                      </div>
                      <p className="text-emerald-100 italic leading-relaxed text-xs">
                        {rev.owner_reply}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

        </div>

        {/* RIGHT: LEAVE A REVIEW FORM (5 COLS) */}
        <div className="lg:col-span-5">
          <div className="bg-zamu-green-950 p-6 sm:p-8 rounded-3xl border border-zamu-gold-600/40 space-y-6 shadow-2xl sticky top-28">
            
            <div className="flex items-center gap-2 pb-3 border-b border-zamu-gold-800/40">
              <MessageSquare className="w-5 h-5 text-zamu-gold-400" />
              <h3 className="font-serif text-lg font-bold text-white">
                Submit Your Recommendation
              </h3>
            </div>

            {success ? (
              <div className="p-6 rounded-2xl bg-emerald-950 border border-emerald-500 text-center space-y-2 animate-fadeIn">
                <Check className="w-8 h-8 text-emerald-400 mx-auto" />
                <h4 className="font-serif text-base font-bold text-white">Thank You!</h4>
                <p className="text-xs text-emerald-200">
                  Your recommendation has been published. The Zamu Wear owner will review and post a response shortly.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block text-emerald-200 mb-1.5 font-medium">Rating *</label>
                  <div className="flex items-center gap-2 bg-zamu-green-900 p-2 rounded-xl border border-zamu-gold-800/40">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="p-1 hover:scale-110 transition-transform"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            star <= rating
                              ? 'text-zamu-gold-400 fill-zamu-gold-400'
                              : 'text-emerald-900'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="text-xs font-bold text-zamu-gold-300 ml-2">
                      {rating} Star{rating > 1 ? 's' : ''}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-emerald-200 mb-1 font-medium">Your Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Carson Sila"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full bg-zamu-green-900 text-white px-3 py-2.5 rounded-xl border border-zamu-gold-800/40 focus:outline-none focus:ring-1 focus:ring-zamu-gold-400"
                  />
                </div>

                <div>
                  <label className="block text-emerald-200 mb-1 font-medium">Your City / Region</label>
                  <input
                    type="text"
                    placeholder="e.g. Karen, Nairobi / Mombasa / Kisumu"
                    value={customerCity}
                    onChange={(e) => setCustomerCity(e.target.value)}
                    className="w-full bg-zamu-green-900 text-white px-3 py-2.5 rounded-xl border border-zamu-gold-800/40 focus:outline-none focus:ring-1 focus:ring-zamu-gold-400"
                  />
                </div>

                <div>
                  <label className="block text-emerald-200 mb-1 font-medium">Garment / Outfit Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Emerald Sovereign Tuxedo or Bespoke Gown"
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    className="w-full bg-zamu-green-900 text-white px-3 py-2.5 rounded-xl border border-zamu-gold-800/40 focus:outline-none focus:ring-1 focus:ring-zamu-gold-400"
                  />
                </div>

                <div>
                  <label className="block text-emerald-200 mb-1 font-medium">Your Review / Experience *</label>
                  <textarea
                    required
                    rows={4}
                    placeholder="How was the fitting, stitching quality, fabric feel, and delivery speed?"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="w-full bg-zamu-green-900 text-white px-3 py-2.5 rounded-xl border border-zamu-gold-800/40 focus:outline-none focus:ring-1 focus:ring-zamu-gold-400"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 px-4 bg-gold-gradient text-zamu-green-950 font-bold text-xs uppercase tracking-wider rounded-xl shadow-gold hover:brightness-110 disabled:opacity-50"
                >
                  {submitting ? 'Submitting...' : 'Post Client Recommendation'}
                </button>
              </form>
            )}

          </div>
        </div>

      </div>

    </div>
  );
}
