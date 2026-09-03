import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { CartItem, Product, ProductColor, DeliveryType } from './types';

interface ZamuStoreState {
  cart: CartItem[];
  wishlist: string[]; // Product IDs
  currency: 'KES' | 'USD';
  isCartOpen: boolean;
  activeRole: 'customer' | 'owner';
  deliveryType: DeliveryType;

  // Actions
  addToCart: (product: Product, size: string, color: ProductColor, quantity: number) => { success: boolean; message: string };
  updateQuantity: (cartItemId: string, delta: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  setCurrency: (currency: 'KES' | 'USD') => void;
  setIsCartOpen: (isOpen: boolean) => void;
  setActiveRole: (role: 'customer' | 'owner') => void;
  setDeliveryType: (type: DeliveryType) => void;

  // Computed helpers
  getCartSubtotal: () => number;
  getDeliveryFee: () => number;
  getCartTotal: () => number;
  getCartCount: () => number;
}

export const useZamuStore = create<ZamuStoreState>()(
  persist(
    (set, get) => ({
      cart: [],
      wishlist: [],
      currency: 'KES',
      isCartOpen: false,
      activeRole: 'customer',
      deliveryType: 'courier',

      addToCart: (product, size, color, quantity) => {
        if (!product.in_stock || product.stock_count <= 0) {
          return { success: false, message: 'This item is currently out of stock.' };
        }

        const currentCart = get().cart;
        const existingIndex = currentCart.findIndex(
          (item) =>
            item.productId === product.id &&
            item.size === size &&
            item.color.name === color.name
        );

        if (existingIndex > -1) {
          const existingItem = currentCart[existingIndex];
          const newQty = existingItem.quantity + quantity;
          if (newQty > product.stock_count) {
            return {
              success: false,
              message: `Only ${product.stock_count} items available in stock.`,
            };
          }
          const updatedCart = [...currentCart];
          updatedCart[existingIndex] = {
            ...existingItem,
            quantity: newQty,
          };
          set({ cart: updatedCart, isCartOpen: true });
          return { success: true, message: 'Cart updated successfully!' };
        } else {
          if (quantity > product.stock_count) {
            return {
              success: false,
              message: `Only ${product.stock_count} items available in stock.`,
            };
          }
          const newItem: CartItem = {
            id: `cart-${product.id}-${size}-${color.name}-${Date.now()}`,
            productId: product.id,
            name: product.name,
            slug: product.slug,
            price: product.price,
            image: product.images[0] || '',
            size,
            color,
            quantity,
            maxStock: product.stock_count,
          };
          set({ cart: [...currentCart, newItem], isCartOpen: true });
          return { success: true, message: 'Added to your bag!' };
        }
      },

      updateQuantity: (cartItemId, delta) => {
        const currentCart = get().cart;
        const updatedCart = currentCart
          .map((item) => {
            if (item.id === cartItemId) {
              const newQty = item.quantity + delta;
              if (newQty <= 0) return null;
              if (newQty > item.maxStock) return item;
              return { ...item, quantity: newQty };
            }
            return item;
          })
          .filter(Boolean) as CartItem[];

        set({ cart: updatedCart });
      },

      removeFromCart: (cartItemId) => {
        set({ cart: get().cart.filter((item) => item.id !== cartItemId) });
      },

      clearCart: () => {
        set({ cart: [] });
      },

      toggleWishlist: (productId) => {
        const current = get().wishlist;
        if (current.includes(productId)) {
          set({ wishlist: current.filter((id) => id !== productId) });
        } else {
          set({ wishlist: [...current, productId] });
        }
      },

      isInWishlist: (productId) => {
        return get().wishlist.includes(productId);
      },

      setCurrency: (currency) => set({ currency }),
      setIsCartOpen: (isCartOpen) => set({ isCartOpen }),
      setActiveRole: (activeRole) => set({ activeRole }),
      setDeliveryType: (deliveryType) => set({ deliveryType }),

      getCartSubtotal: () => {
        return get().cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
      },

      getDeliveryFee: () => {
        const subtotal = get().getCartSubtotal();
        if (subtotal === 0) return 0;
        const deliveryType = get().deliveryType;
        if (deliveryType === 'pickup') return 0;
        if (deliveryType === 'sacco') return 500; // Average Bus Sacco parcel fee
        // Courier doorstep
        return subtotal > 50000 ? 0 : 400; // Free delivery over 50k
      },

      getCartTotal: () => {
        const subtotal = get().getCartSubtotal();
        if (subtotal === 0) return 0;
        return subtotal + get().getDeliveryFee();
      },

      getCartCount: () => {
        return get().cart.reduce((sum, item) => sum + item.quantity, 0);
      },
    }),
    {
      name: 'zamu-store-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
