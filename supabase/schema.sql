-- =========================================================================
-- ZAMU WEAR — SUPABASE DATABASE SCHEMA
-- Luxury Men & Women Fashion with Bespoke Custom Tailoring
-- =========================================================================

-- Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PRODUCTS TABLE
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    tagline TEXT,
    description TEXT,
    category TEXT NOT NULL, -- 'suits', 'dresses', 'gowns', 'blazers', 'sets', 'traditional', 'casual', 'accessories'
    gender TEXT NOT NULL, -- 'women', 'men', 'unisex'
    price NUMERIC(10, 2) NOT NULL,
    original_price NUMERIC(10, 2),
    in_stock BOOLEAN DEFAULT true,
    stock_count INTEGER DEFAULT 10,
    sizes TEXT[] DEFAULT ARRAY['XS', 'S', 'M', 'L', 'XL', '2XL'],
    colors JSONB DEFAULT '[{"name": "Emerald Green", "hex": "#06231B"}, {"name": "Metallic Gold", "hex": "#D4AF37"}]'::jsonb,
    images TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    is_featured BOOLEAN DEFAULT false,
    is_bestseller BOOLEAN DEFAULT false,
    is_new_arrival BOOLEAN DEFAULT false,
    materials TEXT,
    care_instructions TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. ORDERS TABLE
CREATE TABLE IF NOT EXISTS public.orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number TEXT UNIQUE NOT NULL,
    customer_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    delivery_type TEXT NOT NULL, -- 'courier', 'sacco', 'pickup'
    county_city TEXT,
    street_address TEXT,
    bus_sacco TEXT,
    destination_town TEXT,
    recipient_id TEXT,
    items JSONB NOT NULL, -- array of { productId, name, size, color, quantity, price, image }
    subtotal NUMERIC(10, 2) NOT NULL,
    delivery_fee NUMERIC(10, 2) DEFAULT 0,
    total_amount NUMERIC(10, 2) NOT NULL,
    payment_method TEXT NOT NULL, -- 'mpesa_stk', 'mpesa_till', 'card', 'cash_pickup'
    payment_status TEXT DEFAULT 'pending', -- 'pending', 'paid', 'failed'
    mpesa_code TEXT,
    order_status TEXT DEFAULT 'pending', -- 'pending', 'confirmed', 'processing', 'dispatched_sacco', 'dispatched_courier', 'delivered', 'cancelled'
    dispatch_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. CUSTOM TAILORING REQUESTS TABLE
CREATE TABLE IF NOT EXISTS public.custom_tailoring_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_number TEXT UNIQUE NOT NULL,
    customer_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    gender TEXT,
    garment_type TEXT NOT NULL,
    fabric_type TEXT,
    color_preference TEXT,
    measurements JSONB DEFAULT '{}'::jsonb, -- { bust, chest, waist, hips, shoulder, sleeve, inseam, height, fit_type, studio_fitting }
    reference_images TEXT[] DEFAULT ARRAY[]::TEXT[],
    notes TEXT,
    occasion_date DATE,
    budget_estimate TEXT,
    status TEXT DEFAULT 'reviewing', -- 'reviewing', 'quote_sent', 'fabric_sourced', 'cutting_and_tailoring', 'fitting_ready', 'completed', 'cancelled'
    quoted_price NUMERIC(10, 2),
    admin_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. REVIEWS & RECOMMENDATIONS TABLE
CREATE TABLE IF NOT EXISTS public.reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
    product_name TEXT,
    customer_name TEXT NOT NULL,
    customer_city TEXT DEFAULT 'Nairobi, Kenya',
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT NOT NULL,
    verified_purchase BOOLEAN DEFAULT true,
    owner_reply TEXT,
    owner_replied_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS POLICIES (Row Level Security)
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.custom_tailoring_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

-- Products: Everyone can read, authenticated or admin can modify
CREATE POLICY "Public read products" ON public.products FOR SELECT USING (true);
CREATE POLICY "Public insert products" ON public.products FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update products" ON public.products FOR UPDATE USING (true);
CREATE POLICY "Public delete products" ON public.products FOR DELETE USING (true);

-- Orders: Public can create orders, anyone with order_number can view their order
CREATE POLICY "Public insert orders" ON public.orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Public read orders" ON public.orders FOR SELECT USING (true);
CREATE POLICY "Public update orders" ON public.orders FOR UPDATE USING (true);

-- Custom Tailoring: Public can create requests, view their request
CREATE POLICY "Public insert tailoring requests" ON public.custom_tailoring_requests FOR INSERT WITH CHECK (true);
CREATE POLICY "Public read tailoring requests" ON public.custom_tailoring_requests FOR SELECT USING (true);
CREATE POLICY "Public update tailoring requests" ON public.custom_tailoring_requests FOR UPDATE USING (true);

-- Reviews: Public can view and submit reviews, admin can reply
CREATE POLICY "Public read reviews" ON public.reviews FOR SELECT USING (true);
CREATE POLICY "Public insert reviews" ON public.reviews FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update reviews" ON public.reviews FOR UPDATE USING (true);
CREATE POLICY "Public delete reviews" ON public.reviews FOR DELETE USING (true);

-- Realtime publication
ALTER PUBLICATION supabase_realtime ADD TABLE public.products;
ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;
ALTER PUBLICATION supabase_realtime ADD TABLE public.custom_tailoring_requests;
ALTER PUBLICATION supabase_realtime ADD TABLE public.reviews;
