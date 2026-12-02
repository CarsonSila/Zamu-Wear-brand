'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { 
  ShieldCheck, 
  Package, 
  ShoppingCart, 
  Scissors, 
  MessageSquare, 
  TrendingUp, 
  AlertCircle, 
  Plus, 
  Edit, 
  Trash2, 
  Crown, 
  X,
  ExternalLink,
  RefreshCw
} from 'lucide-react';
import { Product, Order, CustomTailoringRequest, Review, GarmentCategory, GarmentGender } from '@/lib/types';
import { dataService } from '@/lib/supabaseClient';
import { formatPrice, formatDate, formatDateTime } from '@/lib/utils';
import { useZamuStore } from '@/lib/store';

export default function AdminDashboardPage() {
  const { currency } = useZamuStore();

  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'orders' | 'tailoring' | 'reviews'>('overview');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [tailoringRequests, setTailoringRequests] = useState<CustomTailoringRequest[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  // Add/Edit Product Modal
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [formName, setFormName] = useState('');
  const [formTagline, setFormTagline] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formPrice, setFormPrice] = useState(25000);
  const [formCategory, setFormCategory] = useState<GarmentCategory>('suits');
  const [formGender, setFormGender] = useState<GarmentGender>('women');
  const [formStockCount, setFormStockCount] = useState(10);
  const [formSizes, setFormSizes] = useState('XS, S, M, L, XL');
  const [formColors, setFormColors] = useState('Forest Emerald (#0C2919), Gold (#C89D3C)');
  const [formImage, setFormImage] = useState('https://images.unsplash.com/photo-1594938298603-c8148c4dae35?q=80&w=1000&auto=format&fit=crop');
  const [formMaterials, setFormMaterials] = useState('100% Italian Silk & Velvet');

  // Review Reply State
  const [replyReviewId, setReplyReviewId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  const [tailoringQuotePrice] = useState<number>(45000);
  const [tailoringAdminNotes] = useState('');

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [prods, ords, reqs, revs] = await Promise.all([
        dataService.getProducts(),
        dataService.getOrders(),
        dataService.getTailoringRequests(),
        dataService.getReviews(),
      ]);
      setProducts(prods);
      setOrders(ords);
      setTailoringRequests(reqs);
      setReviews(revs);
    } catch (err) {
      console.error('Failed to load admin data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
    const handleUpdate = () => loadAllData();
    window.addEventListener('zamu_storage_updated', handleUpdate);
    return () => window.removeEventListener('zamu_storage_updated', handleUpdate);
  }, []);

  const totalRevenue = orders.reduce((sum, o) => sum + (o.payment_status === 'paid' ? o.total_amount : 0), 0);
  const outOfStockProducts = products.filter((p) => !p.in_stock || p.stock_count <= 0);
  const activeTailoringProjects = tailoringRequests.filter((r) => r.status !== 'completed' && r.status !== 'cancelled');
  const pendingOrders = orders.filter((o) => o.order_status === 'pending' || o.order_status === 'processing');

  const handleOpenNewProduct = () => {
    setEditingProductId(null);
    setFormName('');
    setFormTagline('');
    setFormDescription('');
    setFormPrice(25000);
    setFormCategory('suits');
    setFormGender('women');
    setFormStockCount(10);
    setFormSizes('XS, S, M, L, XL');
    setFormColors('Forest Emerald (#0C2919), Gold (#C89D3C)');
    setFormImage('https://images.unsplash.com/photo-1594938298603-c8148c4dae35?q=80&w=1000&auto=format&fit=crop');
    setFormMaterials('100% Italian Silk & Velvet');
    setProductModalOpen(true);
  };

  const handleEditProduct = (prod: Product) => {
    setEditingProductId(prod.id);
    setFormName(prod.name);
    setFormTagline(prod.tagline || '');
    setFormDescription(prod.description);
    setFormPrice(prod.price);
    setFormCategory(prod.category);
    setFormGender(prod.gender);
    setFormStockCount(prod.stock_count);
    setFormSizes(prod.sizes.join(', '));
    setFormColors(prod.colors.map((c) => `${c.name} (${c.hex})`).join(', '));
    setFormImage(prod.images[0] || '');
    setFormMaterials(prod.materials || '');
    setProductModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formPrice) return;

    const sizesArr = formSizes.split(',').map((s) => s.trim()).filter(Boolean);
    const colorsArr = formColors.split(',').map((c) => {
      const match = c.match(/(.*?)\s*\((.*?)\)/);
      if (match) {
        return { name: match[1].trim(), hex: match[2].trim() };
      }
      return { name: c.trim(), hex: '#0C2919' };
    });

    await dataService.saveProduct({
      id: editingProductId || undefined,
      name: formName.trim(),
      tagline: formTagline.trim(),
      description: formDescription.trim(),
      price: Number(formPrice),
      category: formCategory,
      gender: formGender,
      stock_count: Number(formStockCount),
      in_stock: Number(formStockCount) > 0,
      sizes: sizesArr.length > 0 ? sizesArr : ['M', 'L'],
      colors: colorsArr.length > 0 ? colorsArr : [{ name: 'Forest Emerald', hex: '#0C2919' }],
      images: [formImage.trim()],
      materials: formMaterials.trim(),
    });

    setProductModalOpen(false);
    await loadAllData();
  };

  const handleDeleteProduct = async (id: string) => {
    if (confirm('Are you sure you want to remove this garment from the store?')) {
      await dataService.deleteProduct(id);
      await loadAllData();
    }
  };

  const handleQuickStockUpdate = async (productId: string, newStock: number) => {
    await dataService.updateStock(productId, Math.max(0, newStock));
    await loadAllData();
  };

  const handleUpdateOrderStatus = async (orderId: string, status: Order['order_status'], notes?: string) => {
    await dataService.updateOrderStatus(orderId, status, notes);
    await loadAllData();
  };

  const handleUpdateTailoring = async (reqId: string, status: CustomTailoringRequest['status']) => {
    await dataService.updateTailoringStatus(reqId, status, tailoringQuotePrice, tailoringAdminNotes);
    await loadAllData();
  };

  const handleSaveReply = async (reviewId: string) => {
    if (!replyText.trim()) return;
    await dataService.replyToReview(reviewId, replyText.trim());
    setReplyReviewId(null);
    setReplyText('');
    await loadAllData();
  };

  if (loading && products.length === 0) {
    return (
      <div className="p-16 text-center text-zamu-green-900 font-serif">
        Loading Owner Command Center...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* TOP HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-zamu-gold-500/30">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-zamu-gold-100 text-zamu-green-900 border border-zamu-gold-500/40">
              <ShieldCheck className="w-5 h-5 text-zamu-gold-600" />
            </span>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-zamu-green-900">
              Zamu Wear Owner Command Center
            </h1>
          </div>
          <p className="text-xs text-zamu-charcoal-700 mt-1">
            Real-time Inventory, Sacco Parcel Logistics, Bespoke Tailoring &amp; Client Feedback
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              if (confirm('Reset mock database to fresh defaults?')) {
                dataService.resetDefaults();
                loadAllData();
              }
            }}
            className="px-3.5 py-2 bg-[#FFFDF9] border border-zamu-gold-500/40 text-zamu-charcoal-700 hover:text-zamu-green-900 rounded-full text-xs flex items-center gap-1.5 transition-colors font-medium shadow-sm"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset Demo Seed</span>
          </button>

          <Link
            href="/shop"
            className="px-4 py-2 bg-zamu-green-900 text-[#FAF4E8] hover:bg-zamu-green-800 border border-zamu-gold-500/40 rounded-full text-xs font-semibold flex items-center gap-1.5 shadow-sm"
          >
            <ExternalLink className="w-3.5 h-3.5 text-zamu-gold-300" />
            <span>View Live Storefront</span>
          </Link>
        </div>
      </div>

      {/* EXECUTIVE ANALYTICS METRICS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-[#FFFDF9] p-5 rounded-3xl border border-zamu-gold-500/35 shadow-luxury space-y-2">
          <div className="flex justify-between items-center text-xs text-zamu-charcoal-700 font-medium">
            <span>Total Sales Revenue</span>
            <TrendingUp className="w-4 h-4 text-zamu-gold-600" />
          </div>
          <p className="font-serif text-2xl font-bold text-zamu-gold-700">
            {formatPrice(totalRevenue, currency)}
          </p>
          <span className="text-[11px] text-zamu-charcoal-700/80 block">From {orders.length} completed transactions</span>
        </div>

        <div className="bg-[#FFFDF9] p-5 rounded-3xl border border-zamu-gold-500/35 shadow-luxury space-y-2">
          <div className="flex justify-between items-center text-xs text-zamu-charcoal-700 font-medium">
            <span>Fulfillment Orders</span>
            <ShoppingCart className="w-4 h-4 text-zamu-gold-600" />
          </div>
          <p className="font-serif text-2xl font-bold text-zamu-green-900">
            {orders.length} Orders
          </p>
          <span className="text-[11px] text-zamu-gold-700 block font-semibold">
            {pendingOrders.length} pending dispatch
          </span>
        </div>

        <div className="bg-[#FFFDF9] p-5 rounded-3xl border border-zamu-gold-500/35 shadow-luxury space-y-2">
          <div className="flex justify-between items-center text-xs text-zamu-charcoal-700 font-medium">
            <span>Bespoke Tailoring Requests</span>
            <Scissors className="w-4 h-4 text-zamu-gold-600" />
          </div>
          <p className="font-serif text-2xl font-bold text-zamu-green-900">
            {tailoringRequests.length} Custom Requests
          </p>
          <span className="text-[11px] text-zamu-charcoal-700/80 block">
            {activeTailoringProjects.length} in atelier production
          </span>
        </div>

        <div className="bg-[#FFFDF9] p-5 rounded-3xl border border-zamu-gold-500/35 shadow-luxury space-y-2">
          <div className="flex justify-between items-center text-xs text-zamu-charcoal-700 font-medium">
            <span>Stock Inventory Status</span>
            <AlertCircle className="w-4 h-4 text-rose-700" />
          </div>
          <p className="font-serif text-2xl font-bold text-zamu-green-900">
            {products.length} Garments
          </p>
          <span className={`text-[11px] font-bold block ${outOfStockProducts.length > 0 ? 'text-rose-700' : 'text-zamu-green-700'}`}>
            {outOfStockProducts.length} items out of stock
          </span>
        </div>

      </div>

      {/* DASHBOARD NAVIGATION TABS */}
      <div className="flex items-center gap-2 overflow-x-auto bg-[#FFFDF9] p-2 rounded-2xl border border-zamu-gold-500/35 shadow-sm">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 ${
            activeTab === 'overview'
              ? 'bg-zamu-green-900 text-[#FAF4E8] shadow-sm font-bold'
              : 'text-zamu-charcoal-700 hover:text-zamu-green-900'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Dashboard Overview</span>
        </button>

        <button
          onClick={() => setActiveTab('products')}
          className={`px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 ${
            activeTab === 'products'
              ? 'bg-zamu-green-900 text-[#FAF4E8] shadow-sm font-bold'
              : 'text-zamu-charcoal-700 hover:text-zamu-green-900'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>Inventory &amp; Stock ({products.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('orders')}
          className={`px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 ${
            activeTab === 'orders'
              ? 'bg-zamu-green-900 text-[#FAF4E8] shadow-sm font-bold'
              : 'text-zamu-charcoal-700 hover:text-zamu-green-900'
          }`}
        >
          <ShoppingCart className="w-4 h-4" />
          <span>Orders &amp; Sacco Parcels ({orders.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('tailoring')}
          className={`px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 ${
            activeTab === 'tailoring'
              ? 'bg-zamu-green-900 text-[#FAF4E8] shadow-sm font-bold'
              : 'text-zamu-charcoal-700 hover:text-zamu-green-900'
          }`}
        >
          <Scissors className="w-4 h-4" />
          <span>Custom Tailoring ({tailoringRequests.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('reviews')}
          className={`px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 ${
            activeTab === 'reviews'
              ? 'bg-zamu-green-900 text-[#FAF4E8] shadow-sm font-bold'
              : 'text-zamu-charcoal-700 hover:text-zamu-green-900'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Client Feedback &amp; Replies ({reviews.length})</span>
        </button>
      </div>

      {/* TAB 1: DASHBOARD OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fadeIn">
          
          <div className="bg-[#FFFDF9] p-6 rounded-3xl border border-zamu-gold-500/35 space-y-4 shadow-luxury">
            <div className="flex justify-between items-center pb-3 border-b border-zamu-gold-500/20">
              <h3 className="font-serif text-base font-bold text-zamu-green-900 flex items-center gap-2">
                <ShoppingCart className="w-4 h-4 text-zamu-gold-600" />
                <span>Recent Client Orders</span>
              </h3>
              <button
                onClick={() => setActiveTab('orders')}
                className="text-xs text-zamu-gold-700 font-semibold hover:underline"
              >
                View All
              </button>
            </div>

            <div className="space-y-3">
              {orders.slice(0, 4).map((ord) => (
                <div key={ord.id} className="p-3.5 rounded-2xl bg-[#FAF4E8] border border-zamu-gold-500/25 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-mono font-bold text-zamu-gold-700">{ord.order_number}</span>
                    <p className="text-zamu-green-900 font-semibold">{ord.customer_name}</p>
                    <span className="text-[11px] text-zamu-charcoal-700">
                      {ord.delivery_type === 'sacco' ? `Sacco: ${ord.bus_sacco}` : 'Courier Delivery'}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-zamu-green-900 block">{formatPrice(ord.total_amount, currency)}</span>
                    <span className="text-[10px] uppercase font-bold text-zamu-green-900 bg-zamu-green-100 px-2 py-0.5 rounded border border-zamu-green-700/25">
                      {ord.order_status.replace(/_/g, ' ')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#FFFDF9] p-6 rounded-3xl border border-zamu-gold-500/35 space-y-4 shadow-luxury">
            <div className="flex justify-between items-center pb-3 border-b border-zamu-gold-500/20">
              <h3 className="font-serif text-base font-bold text-zamu-green-900 flex items-center gap-2">
                <Scissors className="w-4 h-4 text-zamu-gold-600" />
                <span>Active Bespoke Tailoring Projects</span>
              </h3>
              <button
                onClick={() => setActiveTab('tailoring')}
                className="text-xs text-zamu-gold-700 font-semibold hover:underline"
              >
                Open Studio
              </button>
            </div>

            <div className="space-y-3">
              {tailoringRequests.slice(0, 4).map((req) => (
                <div key={req.id} className="p-3.5 rounded-2xl bg-[#FAF4E8] border border-zamu-gold-500/25 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-mono font-bold text-zamu-gold-700">{req.request_number}</span>
                    <p className="text-zamu-green-900 font-semibold">{req.customer_name}</p>
                    <p className="text-[11px] text-zamu-charcoal-700 truncate max-w-[220px]">{req.garment_type}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] uppercase font-bold text-zamu-green-900 bg-zamu-gold-100 px-2 py-0.5 rounded border border-zamu-gold-500/40 block">
                      {req.status.replace(/_/g, ' ')}
                    </span>
                    <span className="text-[10px] text-zamu-charcoal-700 block mt-1">
                      {formatDate(req.created_at)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* TAB 2: INVENTORY & STOCK */}
      {activeTab === 'products' && (
        <div className="bg-[#FFFDF9] p-6 rounded-3xl border border-zamu-gold-500/35 space-y-6 animate-fadeIn shadow-luxury">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zamu-gold-500/25">
            <div>
              <h3 className="font-serif text-xl font-bold text-zamu-green-900">Garment Catalog &amp; Stock Visibility</h3>
              <p className="text-xs text-zamu-charcoal-700">
                Manage ready-to-wear pieces, adjust stock counters, toggle out-of-stock, and add new luxury items.
              </p>
            </div>

            <button
              onClick={handleOpenNewProduct}
              className="px-5 py-2.5 bg-zamu-green-900 text-[#FAF4E8] hover:bg-zamu-green-800 border border-zamu-gold-500/50 font-bold text-xs uppercase tracking-wider rounded-full flex items-center gap-1.5 self-start"
            >
              <Plus className="w-4 h-4 text-zamu-gold-300" />
              <span>Add New Garment</span>
            </button>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-zamu-gold-500/30">
            <table className="w-full text-xs text-left">
              <thead className="bg-zamu-green-900 text-[#FAF4E8]">
                <tr>
                  <th className="p-3">Garment</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Gender</th>
                  <th className="p-3">Price</th>
                  <th className="p-3">Live Stock</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zamu-gold-500/15 text-zamu-charcoal-800">
                {products.map((prod) => (
                  <tr key={prod.id} className="hover:bg-zamu-cream-100">
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <div className="relative w-10 h-12 rounded-lg overflow-hidden bg-zamu-cream-200 shrink-0 border border-zamu-gold-500/25">
                          <Image src={prod.images[0]} alt="" fill className="object-cover" />
                        </div>
                        <div>
                          <span className="font-serif font-bold text-zamu-green-900 block">{prod.name}</span>
                          <span className="text-[10px] text-zamu-charcoal-700/70">Slug: {prod.slug}</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-3 uppercase font-medium text-[11px]">{prod.category}</td>
                    <td className="p-3 uppercase font-medium text-[11px]">{prod.gender}</td>
                    <td className="p-3 font-bold text-zamu-gold-700">{formatPrice(prod.price, currency)}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleQuickStockUpdate(prod.id, prod.stock_count - 1)}
                          className="w-6 h-6 rounded bg-[#FAF4E8] border border-zamu-gold-500/40 flex items-center justify-center text-zamu-green-900 hover:bg-zamu-cream-200 font-bold"
                        >
                          -
                        </button>
                        <span className="font-bold text-zamu-green-900 min-w-[20px] text-center">{prod.stock_count}</span>
                        <button
                          onClick={() => handleQuickStockUpdate(prod.id, prod.stock_count + 1)}
                          className="w-6 h-6 rounded bg-[#FAF4E8] border border-zamu-gold-500/40 flex items-center justify-center text-zamu-green-900 hover:bg-zamu-cream-200 font-bold"
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td className="p-3">
                      {prod.in_stock && prod.stock_count > 0 ? (
                        <span className="text-[10px] bg-zamu-green-100 text-zamu-green-900 border border-zamu-green-700/25 px-2.5 py-0.5 rounded-full font-bold">
                          In Stock
                        </span>
                      ) : (
                        <span className="text-[10px] bg-rose-50 text-rose-800 border border-rose-300 px-2.5 py-0.5 rounded-full font-bold">
                          Out of Stock
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleEditProduct(prod)}
                          className="p-1.5 text-zamu-gold-700 hover:text-zamu-green-900 rounded-lg hover:bg-zamu-cream-200"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(prod.id)}
                          className="p-1.5 text-rose-700 hover:text-rose-900 rounded-lg hover:bg-rose-50"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </div>
      )}

      {/* TAB 3: ORDERS */}
      {activeTab === 'orders' && (
        <div className="bg-[#FFFDF9] p-6 rounded-3xl border border-zamu-gold-500/35 space-y-6 animate-fadeIn shadow-luxury">
          
          <div>
            <h3 className="font-serif text-xl font-bold text-zamu-green-900">Client Orders &amp; Parcel Fulfillment</h3>
            <p className="text-xs text-zamu-charcoal-700">
              Manage courier and Bus Sacco parcels (EasyCoach, 2NK, Guardian, etc.) with waybill tracking notes.
            </p>
          </div>

          <div className="space-y-4">
            {orders.map((ord) => (
              <div
                key={ord.id}
                className="bg-[#FAF4E8] p-5 rounded-2xl border border-zamu-gold-500/30 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-zamu-gold-500/20 text-xs">
                  <div>
                    <span className="font-mono font-bold text-zamu-gold-700 text-sm">{ord.order_number}</span>
                    <span className="text-zamu-charcoal-700 ml-2">Placed: {formatDateTime(ord.created_at)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-zamu-green-900">{formatPrice(ord.total_amount, currency)}</span>
                    <span className="text-[10px] uppercase font-bold text-zamu-green-900 bg-zamu-green-100 px-2.5 py-0.5 rounded border border-zamu-green-700/25">
                      Payment: {ord.payment_status} ({ord.payment_method}) {ord.mpesa_code ? `[${ord.mpesa_code}]` : ''}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div>
                    <span className="text-zamu-gold-700 uppercase text-[10px] block font-bold">Client Contact</span>
                    <p className="font-bold text-zamu-green-900">{ord.customer_name}</p>
                    <p className="text-zamu-charcoal-700">{ord.phone}</p>
                    <p className="text-zamu-charcoal-700">{ord.email}</p>
                  </div>

                  <div>
                    <span className="text-zamu-gold-700 uppercase text-[10px] block font-bold">Delivery Method</span>
                    {ord.delivery_type === 'sacco' ? (
                      <div className="space-y-0.5 text-zamu-green-900">
                        <p className="font-bold">{ord.bus_sacco}</p>
                        <p>Destination: {ord.destination_town}</p>
                        <p className="font-mono text-zamu-charcoal-700 text-[11px]">Collection ID: {ord.recipient_id}</p>
                      </div>
                    ) : ord.delivery_type === 'courier' ? (
                      <div className="space-y-0.5 text-zamu-green-900">
                        <p className="font-bold">Doorstep Courier</p>
                        <p>{ord.street_address}</p>
                        <p>{ord.county_city}</p>
                      </div>
                    ) : (
                      <p className="text-zamu-green-900 font-bold">Atelier Studio Pickup (Nairobi)</p>
                    )}
                  </div>

                  <div>
                    <span className="text-zamu-gold-700 uppercase text-[10px] block font-bold mb-1">Update Status</span>
                    <select
                      value={ord.order_status}
                      onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value as any)}
                      className="w-full bg-[#FFFDF9] text-xs text-zamu-green-900 font-medium px-3 py-2 rounded-xl border border-zamu-gold-500/40 focus:outline-none"
                    >
                      <option value="pending">Pending Payment</option>
                      <option value="confirmed">Confirmed (Payment Received)</option>
                      <option value="processing">Processing &amp; Steaming</option>
                      <option value="dispatched_sacco">Dispatched via Bus Sacco</option>
                      <option value="dispatched_courier">Dispatched via Doorstep Courier</option>
                      <option value="delivered">Delivered to Client</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>

                <div className="pt-2 border-t border-zamu-gold-500/20 flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    defaultValue={ord.dispatch_notes || ''}
                    placeholder="Enter Bus Sacco Waybill number or Courier rider note..."
                    onBlur={(e) => handleUpdateOrderStatus(ord.id, ord.order_status, e.target.value)}
                    className="flex-1 bg-[#FFFDF9] text-zamu-green-900 text-xs px-3 py-2 rounded-xl border border-zamu-gold-500/35"
                  />
                  <span className="text-[11px] text-zamu-charcoal-700 self-center">
                    (Auto-saved to customer tracking portal on blur)
                  </span>
                </div>
              </div>
            ))}
          </div>

        </div>
      )}

      {/* TAB 4: CUSTOM TAILORING */}
      {activeTab === 'tailoring' && (
        <div className="bg-[#FFFDF9] p-6 rounded-3xl border border-zamu-gold-500/35 space-y-6 animate-fadeIn shadow-luxury">
          
          <div>
            <h3 className="font-serif text-xl font-bold text-zamu-green-900">Bespoke Custom Tailoring Workstation</h3>
            <p className="text-xs text-zamu-charcoal-700">
              Review client design uploads, verify measurements, quote prices, and advance production milestones.
            </p>
          </div>

          <div className="space-y-6">
            {tailoringRequests.map((req) => (
              <div
                key={req.id}
                className="bg-[#FAF4E8] p-6 rounded-2xl border border-zamu-gold-500/30 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-zamu-gold-500/20 text-xs">
                  <div>
                    <span className="font-mono font-bold text-zamu-gold-700 text-sm">{req.request_number}</span>
                    <span className="text-zamu-charcoal-700 ml-2">Submitted: {formatDateTime(req.created_at)}</span>
                  </div>
                  <span className="text-xs uppercase font-bold text-zamu-green-900 bg-zamu-gold-100 px-3 py-1 rounded-full border border-zamu-gold-500/40">
                    Status: {req.status.replace(/_/g, ' ')}
                  </span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-xs">
                  
                  <div className="space-y-2">
                    <span className="text-zamu-gold-700 uppercase text-[10px] font-bold block">Client &amp; Style</span>
                    <p className="font-bold text-zamu-green-900 text-sm">{req.customer_name}</p>
                    <p className="text-zamu-charcoal-700">{req.phone} | {req.email}</p>
                    <div className="pt-2 border-t border-zamu-gold-500/20">
                      <p className="text-zamu-green-900 font-serif font-bold">{req.garment_type}</p>
                      <p className="text-zamu-charcoal-700">Fabric: {req.fabric_type}</p>
                      <p className="text-zamu-charcoal-700">Color: {req.color_preference}</p>
                      {req.occasion_date && <p className="text-zamu-gold-700 font-semibold">Occasion: {formatDate(req.occasion_date)}</p>}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="text-zamu-gold-700 uppercase text-[10px] font-bold block">Submitted Measurements</span>
                    {req.measurements.studio_fitting ? (
                      <p className="text-zamu-green-900 font-bold bg-[#FFFDF9] p-2.5 rounded-xl border border-zamu-gold-500/35">
                        Client requested In-Person Fitting at Nairobi Studio
                      </p>
                    ) : (
                      <div className="grid grid-cols-2 gap-1.5 text-[11px] bg-[#FFFDF9] p-3 rounded-xl border border-zamu-gold-500/25 text-zamu-charcoal-800">
                        {req.measurements.chest && <span>Chest: <strong className="text-zamu-green-900">{req.measurements.chest}&quot;</strong></span>}
                        {req.measurements.waist && <span>Waist: <strong className="text-zamu-green-900">{req.measurements.waist}&quot;</strong></span>}
                        {req.measurements.hips && <span>Hips: <strong className="text-zamu-green-900">{req.measurements.hips}&quot;</strong></span>}
                        {req.measurements.shoulder && <span>Shoulder: <strong className="text-zamu-green-900">{req.measurements.shoulder}&quot;</strong></span>}
                        {req.measurements.sleeve_length && <span>Sleeve: <strong className="text-zamu-green-900">{req.measurements.sleeve_length}&quot;</strong></span>}
                        {req.measurements.trouser_length && <span>Trouser: <strong className="text-zamu-green-900">{req.measurements.trouser_length}&quot;</strong></span>}
                        {req.measurements.dress_length && <span>Dress: <strong className="text-zamu-green-900">{req.measurements.dress_length}&quot;</strong></span>}
                        {req.measurements.height_cm && <span>Height: <strong className="text-zamu-green-900">{req.measurements.height_cm} cm</strong></span>}
                      </div>
                    )}
                    {req.notes && (
                      <p className="text-[11px] text-zamu-charcoal-700 italic mt-1">&quot;{req.notes}&quot;</p>
                    )}
                  </div>

                  <div className="space-y-3">
                    <span className="text-zamu-gold-700 uppercase text-[10px] font-bold block">Design Photos &amp; Milestone</span>
                    {req.reference_images && req.reference_images.length > 0 && (
                      <div className="flex gap-2">
                        {req.reference_images.map((img, i) => (
                          <div key={i} className="relative w-16 h-20 rounded-lg overflow-hidden border border-zamu-gold-500/35 bg-zamu-cream-200">
                            <Image src={img} alt="" fill className="object-cover" />
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="space-y-2 pt-2">
                      <select
                        value={req.status}
                        onChange={(e) => handleUpdateTailoring(req.id, e.target.value as any)}
                        className="w-full bg-[#FFFDF9] text-xs text-zamu-green-900 font-medium px-3 py-2 rounded-xl border border-zamu-gold-500/40 focus:outline-none"
                      >
                        <option value="reviewing">1. Reviewing Design</option>
                        <option value="quote_sent">2. Quote Sent</option>
                        <option value="fabric_sourced">3. Fabric Sourced</option>
                        <option value="cutting_and_tailoring">4. Master Cutting &amp; Tailoring</option>
                        <option value="fitting_ready">5. Fitting Session Ready</option>
                        <option value="completed">6. Completed &amp; Dispatched</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>
                  </div>

                </div>
              </div>
            ))}
          </div>

        </div>
      )}

      {/* TAB 5: CLIENT FEEDBACK & OWNER REPLIES */}
      {activeTab === 'reviews' && (
        <div className="bg-[#FFFDF9] p-6 rounded-3xl border border-zamu-gold-500/35 space-y-6 animate-fadeIn shadow-luxury">
          
          <div>
            <h3 className="font-serif text-xl font-bold text-zamu-green-900">Client Feedback &amp; Owner Response Portal</h3>
            <p className="text-xs text-zamu-charcoal-700">
              Read customer recommendations, view ratings, and publish official verified Zamu Wear responses.
            </p>
          </div>

          <div className="space-y-4">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="bg-[#FAF4E8] p-5 rounded-2xl border border-zamu-gold-500/30 space-y-3"
              >
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <span className="font-serif font-bold text-zamu-green-900 text-sm">{rev.customer_name}</span>
                    <span className="text-zamu-charcoal-700 ml-2">({rev.customer_city})</span>
                    {rev.product_name && (
                      <span className="text-zamu-gold-700 font-semibold block text-[11px]">Outfit: {rev.product_name}</span>
                    )}
                  </div>
                  <div className="text-right">
                    <span className="text-zamu-gold-700 font-bold">{rev.rating} / 5 Stars</span>
                    <span className="text-[10px] text-zamu-charcoal-700/70 block">{formatDate(rev.created_at)}</span>
                  </div>
                </div>

                <p className="text-xs text-zamu-charcoal-800 leading-relaxed italic">
                  &ldquo;{rev.comment}&rdquo;
                </p>

                {rev.owner_reply && (
                  <div className="bg-zamu-green-950 p-3 rounded-xl border border-zamu-gold-500/40 text-xs space-y-1 text-[#FAF4E8]">
                    <div className="flex items-center gap-1.5 text-zamu-gold-300 font-bold text-[11px]">
                      <Crown className="w-3.5 h-3.5 text-zamu-gold-400" />
                      <span>Published Owner Reply:</span>
                    </div>
                    <p className="text-zamu-green-100/90 italic">{rev.owner_reply}</p>
                  </div>
                )}

                {replyReviewId === rev.id ? (
                  <div className="pt-2 space-y-2">
                    <textarea
                      rows={2}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Write your official owner reply to this client..."
                      className="w-full bg-[#FFFDF9] text-zamu-green-900 text-xs p-3 rounded-xl border border-zamu-gold-500/50 focus:outline-none focus:ring-1 focus:ring-zamu-gold-500"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleSaveReply(rev.id)}
                        className="px-4 py-1.5 bg-zamu-green-900 text-[#FAF4E8] font-bold text-xs rounded-full"
                      >
                        Publish Reply
                      </button>
                      <button
                        onClick={() => setReplyReviewId(null)}
                        className="px-4 py-1.5 bg-zamu-cream-200 text-zamu-green-900 text-xs rounded-full hover:bg-zamu-cream-300"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setReplyReviewId(rev.id);
                      setReplyText(rev.owner_reply || '');
                    }}
                    className="text-xs text-zamu-green-900 hover:text-zamu-gold-700 underline font-semibold flex items-center gap-1"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-zamu-gold-600" />
                    <span>{rev.owner_reply ? 'Edit Owner Response' : 'Write Owner Response'}</span>
                  </button>
                )}
              </div>
            ))}
          </div>

        </div>
      )}

      {/* ADD / EDIT PRODUCT MODAL */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="min-h-screen px-4 text-center flex items-center justify-center">
            <div onClick={() => setProductModalOpen(false)} className="fixed inset-0 bg-[#071A0F]/65 backdrop-blur-sm" />
            <div className="inline-block w-full max-w-2xl p-6 my-8 text-left align-middle bg-[#FFFDF9] border border-zamu-gold-500/50 rounded-3xl shadow-2xl relative z-10 text-zamu-green-900 space-y-4">
              
              <div className="flex justify-between items-center pb-3 border-b border-zamu-gold-500/25">
                <h3 className="font-serif text-lg font-bold text-zamu-green-900">
                  {editingProductId ? 'Edit Garment Details' : 'Add New Ready-to-Wear Garment'}
                </h3>
                <button onClick={() => setProductModalOpen(false)} className="text-zamu-charcoal-700 hover:text-zamu-green-900">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveProduct} className="space-y-3 text-xs">
                <div>
                  <label className="block text-zamu-green-900 font-semibold mb-1">Garment Name *</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Emerald Sovereign Velvet Tuxedo or Corseted Gown"
                    className="w-full bg-[#FAF4E8] text-zamu-green-900 px-3 py-2 rounded-xl border border-zamu-gold-500/35"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-zamu-green-900 font-semibold mb-1">Category</label>
                    <select
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value as any)}
                      className="w-full bg-[#FAF4E8] text-zamu-green-900 px-3 py-2 rounded-xl border border-zamu-gold-500/35"
                    >
                      <option value="suits">Suits &amp; Tuxedos</option>
                      <option value="gowns">Corseted Gowns</option>
                      <option value="dresses">Dresses</option>
                      <option value="blazers">Blazers</option>
                      <option value="sets">Co-ord Sets</option>
                      <option value="traditional">African Fusion</option>
                      <option value="accessories">Accessories</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-zamu-green-900 font-semibold mb-1">Gender</label>
                    <select
                      value={formGender}
                      onChange={(e) => setFormGender(e.target.value as any)}
                      className="w-full bg-[#FAF4E8] text-zamu-green-900 px-3 py-2 rounded-xl border border-zamu-gold-500/35"
                    >
                      <option value="women">Women</option>
                      <option value="men">Men</option>
                      <option value="unisex">Unisex</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-zamu-green-900 font-semibold mb-1">Price (KES) *</label>
                    <input
                      type="number"
                      required
                      value={formPrice}
                      onChange={(e) => setFormPrice(Number(e.target.value))}
                      className="w-full bg-[#FAF4E8] text-zamu-green-900 px-3 py-2 rounded-xl border border-zamu-gold-500/35"
                    />
                  </div>

                  <div>
                    <label className="block text-zamu-green-900 font-semibold mb-1">Stock Count (Units) *</label>
                    <input
                      type="number"
                      required
                      value={formStockCount}
                      onChange={(e) => setFormStockCount(Number(e.target.value))}
                      className="w-full bg-[#FAF4E8] text-zamu-green-900 px-3 py-2 rounded-xl border border-zamu-gold-500/35"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-zamu-green-900 font-semibold mb-1">Available Sizes (Comma separated)</label>
                  <input
                    type="text"
                    value={formSizes}
                    onChange={(e) => setFormSizes(e.target.value)}
                    placeholder="XS, S, M, L, XL, 2XL, Custom"
                    className="w-full bg-[#FAF4E8] text-zamu-green-900 px-3 py-2 rounded-xl border border-zamu-gold-500/35"
                  />
                </div>

                <div>
                  <label className="block text-zamu-green-900 font-semibold mb-1">Colors (Name &amp; Hex)</label>
                  <input
                    type="text"
                    value={formColors}
                    onChange={(e) => setFormColors(e.target.value)}
                    placeholder="Forest Emerald (#0C2919), Antique Gold (#C89D3C)"
                    className="w-full bg-[#FAF4E8] text-zamu-green-900 px-3 py-2 rounded-xl border border-zamu-gold-500/35"
                  />
                </div>

                <div>
                  <label className="block text-zamu-green-900 font-semibold mb-1">Image URL</label>
                  <input
                    type="url"
                    value={formImage}
                    onChange={(e) => setFormImage(e.target.value)}
                    className="w-full bg-[#FAF4E8] text-zamu-green-900 px-3 py-2 rounded-xl border border-zamu-gold-500/35"
                  />
                </div>

                <div>
                  <label className="block text-zamu-green-900 font-semibold mb-1">Description</label>
                  <textarea
                    rows={3}
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    className="w-full bg-[#FAF4E8] text-zamu-green-900 px-3 py-2 rounded-xl border border-zamu-gold-500/35"
                  />
                </div>

                <div className="pt-3 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setProductModalOpen(false)}
                    className="px-4 py-2 bg-zamu-cream-200 text-zamu-green-900 font-semibold rounded-full"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-zamu-green-900 text-[#FAF4E8] hover:bg-zamu-green-800 border border-zamu-gold-500/50 font-bold rounded-full"
                  >
                    Save Garment
                  </button>
                </div>
              </form>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
