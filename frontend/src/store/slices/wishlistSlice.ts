import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

interface WishlistState {
  productIds: string[];
  isLoading: boolean;
}

const loadWishlist = (): string[] => {
  try {
    const saved = localStorage.getItem('iraya_wishlist');
    return saved ? (JSON.parse(saved) as string[]) : [];
  } catch {
    return [];
  }
};

const initialState: WishlistState = {
  productIds: loadWishlist(),
  isLoading: false,
};

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {
    setWishlist: (state, action: PayloadAction<string[]>) => {
      state.productIds = Array.from(new Set(action.payload));
      localStorage.setItem('iraya_wishlist', JSON.stringify(state.productIds));
    },
    toggleWishlistItem: (state, action: PayloadAction<string>) => {
      const idx = state.productIds.indexOf(action.payload);
      if (idx > -1) {
        state.productIds.splice(idx, 1);
      } else {
        state.productIds.push(action.payload);
      }
      localStorage.setItem('iraya_wishlist', JSON.stringify(state.productIds));
    },
    clearWishlist: (state) => {
      state.productIds = [];
      localStorage.removeItem('iraya_wishlist');
    },
  },
});

export const { setWishlist, toggleWishlistItem, clearWishlist } = wishlistSlice.actions;
export const selectIsWishlisted =
  (productId: string) => (state: { wishlist: WishlistState }) =>
    state.wishlist.productIds.includes(productId);
export default wishlistSlice.reducer;
