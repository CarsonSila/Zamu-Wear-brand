import { createClient } from '@supabase/supabase-js';
import { Product, Order, CustomTailoringRequest, Review } from './types';
import { INITIAL_PRODUCTS, INITIAL_ORDERS, INITIAL_TAILORING_REQUESTS, INITIAL_REVIEWS } from './initial-data';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// Local Storage Keys for offline/fallback persistence
const STORAGE_KEYS = {
  PRODUCTS: 'zamu_products_v1',
  ORDERS: 'zamu_orders_v1',
  TAILORING: 'zamu_tailoring_v1',
  REVIEWS: 'zamu_reviews_v1',
};

function getLocalData<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch {
    return fallback;
  }
}

function setLocalData<T>(key: string, data: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(data));
    window.dispatchEvent(new Event('zamu_storage_updated'));
  } catch (e) {
    console.error('Failed to save to local storage', e);
  }
}

export const dataService = {
  // PRODUCTS
  async getProducts(): Promise<Product[]> {
    if (supabase) {
      const { data, error } = await supabase.from('products').select('*').order('created_at', { ascending: false });
      if (!error && data && data.length > 0) return data as Product[];
    }
    return getLocalData<Product[]>(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
  },

  async getProductBySlug(slug: string): Promise<Product | null> {
    const products = await this.getProducts();
    return products.find((p) => p.slug === slug) || null;
  },

  async saveProduct(product: Partial<Product> & { id?: string; name: string; price: number }): Promise<Product> {
    const current = await this.getProducts();
    let updatedProduct: Product;

    if (product.id && current.some((p) => p.id === product.id)) {
      // Update existing
      updatedProduct = {
        ...current.find((p) => p.id === product.id)!,
        ...product,
      } as Product;
      const updatedList = current.map((p) => (p.id === product.id ? updatedProduct : p));
      setLocalData(STORAGE_KEYS.PRODUCTS, updatedList);
    } else {
      // Create new
      const id = product.id || `prod-${Date.now()}`;
      const slug = product.slug || product.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      updatedProduct = {
        id,
        slug,
        name: product.name,
        tagline: product.tagline || '',
        description: product.description || '',
        category: product.category || 'suits',
        gender: product.gender || 'women',
        price: Number(product.price),
        original_price: product.original_price ? Number(product.original_price) : undefined,
        in_stock: product.in_stock !== undefined ? product.in_stock : true,
        stock_count: product.stock_count !== undefined ? Number(product.stock_count) : 10,
        sizes: product.sizes || ['XS', 'S', 'M', 'L', 'XL'],
        colors: product.colors || [{ name: 'Forest Emerald', hex: '#0C2919' }, { name: 'Antique Gold', hex: '#C89D3C' }],
        images: product.images && product.images.length > 0 ? product.images : ['https://images.unsplash.com/photo-1594938298603-c8148c4dae35?q=80&w=1000&auto=format&fit=crop'],
        is_featured: Boolean(product.is_featured),
        is_bestseller: Boolean(product.is_bestseller),
        is_new_arrival: Boolean(product.is_new_arrival),
        materials: product.materials || 'Silk & Wool Blend',
        care_instructions: product.care_instructions || 'Dry clean only',
        created_at: new Date().toISOString(),
      };
      setLocalData(STORAGE_KEYS.PRODUCTS, [updatedProduct, ...current]);
    }

    if (supabase) {
      await supabase.from('products').upsert(updatedProduct);
    }

    return updatedProduct;
  },

  async deleteProduct(id: string): Promise<void> {
    const current = await this.getProducts();
    const updated = current.filter((p) => p.id !== id);
    setLocalData(STORAGE_KEYS.PRODUCTS, updated);

    if (supabase) {
      await supabase.from('products').delete().eq('id', id);
    }
  },

  async updateStock(productId: string, newStock: number): Promise<void> {
    const current = await this.getProducts();
    const updated = current.map((p) => {
      if (p.id === productId) {
        return {
          ...p,
          stock_count: newStock,
          in_stock: newStock > 0,
        };
      }
      return p;
    });
    setLocalData(STORAGE_KEYS.PRODUCTS, updated);

    if (supabase) {
      await supabase.from('products').update({ stock_count: newStock, in_stock: newStock > 0 }).eq('id', productId);
    }
  },

  // ORDERS
  async getOrders(): Promise<Order[]> {
    if (supabase) {
      const { data, error } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
      if (!error && data && data.length > 0) return data as Order[];
    }
    return getLocalData<Order[]>(STORAGE_KEYS.ORDERS, INITIAL_ORDERS);
  },

  async getOrderByNumber(orderNumber: string): Promise<Order | null> {
    const orders = await this.getOrders();
    return orders.find((o) => o.order_number.toUpperCase() === orderNumber.toUpperCase().trim()) || null;
  },

  async createOrder(order: Omit<Order, 'id' | 'created_at'>): Promise<Order> {
    const newOrder: Order = {
      ...order,
      id: `ord-${Date.now()}`,
      created_at: new Date().toISOString(),
    };

    const current = await this.getOrders();
    setLocalData(STORAGE_KEYS.ORDERS, [newOrder, ...current]);

    if (supabase) {
      await supabase.from('orders').insert(newOrder);
    }

    // Auto decrement stock for ready-to-wear items
    for (const item of order.items) {
      const products = await this.getProducts();
      const prod = products.find((p) => p.id === item.productId);
      if (prod) {
        const remaining = Math.max(0, prod.stock_count - item.quantity);
        await this.updateStock(prod.id, remaining);
      }
    }

    return newOrder;
  },

  async updateOrderStatus(orderId: string, status: Order['order_status'], notes?: string): Promise<void> {
    const current = await this.getOrders();
    const updated = current.map((o) => {
      if (o.id === orderId) {
        return {
          ...o,
          order_status: status,
          dispatch_notes: notes !== undefined ? notes : o.dispatch_notes,
        };
      }
      return o;
    });
    setLocalData(STORAGE_KEYS.ORDERS, updated);

    if (supabase) {
      await supabase.from('orders').update({ order_status: status, dispatch_notes: notes }).eq('id', orderId);
    }
  },

  // CUSTOM TAILORING REQUESTS
  async getTailoringRequests(): Promise<CustomTailoringRequest[]> {
    if (supabase) {
      const { data, error } = await supabase.from('custom_tailoring_requests').select('*').order('created_at', { ascending: false });
      if (!error && data && data.length > 0) return data as CustomTailoringRequest[];
    }
    return getLocalData<CustomTailoringRequest[]>(STORAGE_KEYS.TAILORING, INITIAL_TAILORING_REQUESTS);
  },

  async getTailoringRequestByNumber(reqNumber: string): Promise<CustomTailoringRequest | null> {
    const requests = await this.getTailoringRequests();
    return requests.find((r) => r.request_number.toUpperCase() === reqNumber.toUpperCase().trim()) || null;
  },

  async createTailoringRequest(req: Omit<CustomTailoringRequest, 'id' | 'created_at'>): Promise<CustomTailoringRequest> {
    const newReq: CustomTailoringRequest = {
      ...req,
      id: `req-${Date.now()}`,
      created_at: new Date().toISOString(),
    };

    const current = await this.getTailoringRequests();
    setLocalData(STORAGE_KEYS.TAILORING, [newReq, ...current]);

    if (supabase) {
      await supabase.from('custom_tailoring_requests').insert(newReq);
    }

    return newReq;
  },

  async updateTailoringStatus(requestId: string, status: CustomTailoringRequest['status'], quote?: number, adminNotes?: string): Promise<void> {
    const current = await this.getTailoringRequests();
    const updated = current.map((r) => {
      if (r.id === requestId) {
        return {
          ...r,
          status,
          quoted_price: quote !== undefined ? quote : r.quoted_price,
          admin_notes: adminNotes !== undefined ? adminNotes : r.admin_notes,
        };
      }
      return r;
    });
    setLocalData(STORAGE_KEYS.TAILORING, updated);

    if (supabase) {
      await supabase.from('custom_tailoring_requests').update({
        status,
        quoted_price: quote,
        admin_notes: adminNotes,
      }).eq('id', requestId);
    }
  },

  // REVIEWS
  async getReviews(): Promise<Review[]> {
    if (supabase) {
      const { data, error } = await supabase.from('reviews').select('*').order('created_at', { ascending: false });
      if (!error && data && data.length > 0) return data as Review[];
    }
    return getLocalData<Review[]>(STORAGE_KEYS.REVIEWS, INITIAL_REVIEWS);
  },

  async createReview(review: Omit<Review, 'id' | 'created_at'>): Promise<Review> {
    const newRev: Review = {
      ...review,
      id: `rev-${Date.now()}`,
      created_at: new Date().toISOString(),
    };

    const current = await this.getReviews();
    setLocalData(STORAGE_KEYS.REVIEWS, [newRev, ...current]);

    if (supabase) {
      await supabase.from('reviews').insert(newRev);
    }

    return newRev;
  },

  async replyToReview(reviewId: string, replyText: string): Promise<void> {
    const current = await this.getReviews();
    const updated = current.map((r) => {
      if (r.id === reviewId) {
        return {
          ...r,
          owner_reply: replyText,
          owner_replied_at: new Date().toISOString(),
        };
      }
      return r;
    });
    setLocalData(STORAGE_KEYS.REVIEWS, updated);

    if (supabase) {
      await supabase.from('reviews').update({
        owner_reply: replyText,
        owner_replied_at: new Date().toISOString(),
      }).eq('id', reviewId);
    }
  },

  // Reset to default seed
  resetDefaults(): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(INITIAL_PRODUCTS));
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(INITIAL_ORDERS));
    localStorage.setItem(STORAGE_KEYS.TAILORING, JSON.stringify(INITIAL_TAILORING_REQUESTS));
    localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(INITIAL_REVIEWS));
    window.dispatchEvent(new Event('zamu_storage_updated'));
  }
};
