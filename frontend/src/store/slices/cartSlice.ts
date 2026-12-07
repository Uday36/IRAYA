import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ICartItem } from '@/types';

interface CartState {
  items: ICartItem[];
  isOpen: boolean;
  isLoading: boolean;
}

const loadCartFromStorage = (): ICartItem[] => {
  try {
    const saved = localStorage.getItem('iraya_cart');
    return saved ? (JSON.parse(saved) as ICartItem[]) : [];
  } catch {
    return [];
  }
};

const initialState: CartState = {
  items: loadCartFromStorage(),
  isOpen: false,
  isLoading: false,
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    setCartItems: (state, action: PayloadAction<ICartItem[]>) => {
      state.items = action.payload;
      localStorage.setItem('iraya_cart', JSON.stringify(action.payload));
    },
    addToCart: (state, action: PayloadAction<ICartItem>) => {
      const existing = state.items.find(
        (item) => item.variantSku === action.payload.variantSku
      );
      if (existing) {
        existing.quantity += action.payload.quantity;
      } else {
        state.items.push(action.payload);
      }
      localStorage.setItem('iraya_cart', JSON.stringify(state.items));
    },
    removeFromCart: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((item) => item.variantSku !== action.payload);
      localStorage.setItem('iraya_cart', JSON.stringify(state.items));
    },
    updateQuantity: (
      state,
      action: PayloadAction<{ variantSku: string; quantity: number }>
    ) => {
      const item = state.items.find((i) => i.variantSku === action.payload.variantSku);
      if (item) {
        item.quantity = Math.max(1, action.payload.quantity);
        localStorage.setItem('iraya_cart', JSON.stringify(state.items));
      }
    },
    clearCart: (state) => {
      state.items = [];
      localStorage.removeItem('iraya_cart');
    },
    toggleCart: (state) => {
      state.isOpen = !state.isOpen;
    },
    openCart: (state) => {
      state.isOpen = true;
    },
    closeCart: (state) => {
      state.isOpen = false;
    },
  },
});

export const {
  setCartItems,
  addToCart,
  removeFromCart,
  updateQuantity,
  clearCart,
  toggleCart,
  openCart,
  closeCart,
} = cartSlice.actions;

export const selectCartItemCount = (state: { cart: CartState }) =>
  state.cart.items.reduce((acc, item) => acc + item.quantity, 0);

export const selectCartSubtotal = (state: { cart: CartState }) =>
  state.cart.items.reduce((acc, item) => acc + item.price * item.quantity, 0);

export default cartSlice.reducer;
