export type GarmentGender = 'women' | 'men' | 'unisex';

export type GarmentCategory = 
  | 'all'
  | 'suits'
  | 'dresses'
  | 'gowns'
  | 'blazers'
  | 'sets'
  | 'traditional'
  | 'casual'
  | 'accessories';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  category: GarmentCategory;
  gender: GarmentGender;
  price: number;
  original_price?: number;
  in_stock: boolean;
  stock_count: number;
  sizes: string[];
  colors: ProductColor[];
  images: string[];
  is_featured?: boolean;
  is_bestseller?: boolean;
  is_new_arrival?: boolean;
  materials?: string;
  care_instructions?: string;
  created_at?: string;
}

export interface CartItem {
  id: string;
  productId: string;
  name: string;
  slug: string;
  price: number;
  image: string;
  size: string;
  color: ProductColor;
  quantity: number;
  maxStock: number;
}

export type DeliveryType = 'courier' | 'sacco' | 'pickup';

export type PaymentMethodType = 'mpesa_stk' | 'mpesa_till' | 'card' | 'cash_pickup';

export type OrderStatus = 
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'dispatched_sacco'
  | 'dispatched_courier'
  | 'delivered'
  | 'cancelled';

export interface Order {
  id: string;
  order_number: string;
  customer_name: string;
  email: string;
  phone: string;
  delivery_type: DeliveryType;
  county_city?: string;
  street_address?: string;
  bus_sacco?: string;
  destination_town?: string;
  recipient_id?: string;
  items: CartItem[];
  subtotal: number;
  delivery_fee: number;
  total_amount: number;
  payment_method: PaymentMethodType;
  payment_status: 'pending' | 'paid' | 'failed';
  mpesa_code?: string;
  order_status: OrderStatus;
  dispatch_notes?: string;
  created_at: string;
}

export interface TailoringMeasurements {
  gender?: string;
  bust?: number;
  chest?: number;
  waist?: number;
  hips?: number;
  shoulder?: number;
  sleeve_length?: number;
  trouser_length?: number;
  dress_length?: number;
  neck?: number;
  height_cm?: number;
  fit_preference?: 'slim' | 'regular' | 'relaxed';
  studio_fitting?: boolean;
  fitting_location?: string;
}

export type TailoringStatus = 
  | 'reviewing'
  | 'quote_sent'
  | 'fabric_sourced'
  | 'cutting_and_tailoring'
  | 'fitting_ready'
  | 'completed'
  | 'cancelled';

export interface CustomTailoringRequest {
  id: string;
  request_number: string;
  customer_name: string;
  email: string;
  phone: string;
  gender: GarmentGender;
  garment_type: string;
  fabric_type: string;
  color_preference: string;
  measurements: TailoringMeasurements;
  reference_images: string[];
  notes: string;
  occasion_date?: string;
  budget_estimate?: string;
  status: TailoringStatus;
  quoted_price?: number;
  admin_notes?: string;
  created_at: string;
}

export interface Review {
  id: string;
  product_id?: string;
  product_name?: string;
  customer_name: string;
  customer_city?: string;
  rating: number; // 1-5
  comment: string;
  verified_purchase: boolean;
  owner_reply?: string;
  owner_replied_at?: string;
  created_at: string;
}
