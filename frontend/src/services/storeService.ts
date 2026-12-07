import api from './api';
import type {
  ApiResponse,
  ICategory,
  ICollection,
  IOrder,
  IProduct,
  IStoreSettings,
  IUser,
  ProductFilters,
} from '@/types';

export interface ProductListData {
  items: IProduct[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export const authService = {
  login: async (payload: { email: string; password: string }) => {
    const { data } = await api.post<ApiResponse<{ user: IUser; token: string }>>(
      '/auth/login',
      payload
    );
    return data.data;
  },
  register: async (payload: {
    name: string;
    email: string;
    password: string;
    phone?: string;
  }) => {
    const { data } = await api.post<ApiResponse<{ user: IUser; token: string }>>(
      '/auth/register',
      payload
    );
    return data.data;
  },
  logout: async () => {
    await api.post('/auth/logout');
  },
  getMe: async () => {
    const { data } = await api.get<ApiResponse<{ user: IUser }>>('/auth/me');
    return data.data.user;
  },
};

export const storeService = {
  getPublicSettings: async () => {
    const { data } = await api.get<ApiResponse<IStoreSettings>>('/settings/public');
    return data.data;
  },
  getFeaturedProducts: async () => {
    const { data } = await api.get<ApiResponse<{ items: IProduct[] }>>(
      '/products/featured?limit=10'
    );
    return data.data.items.slice(0, 10);
  },
  getProducts: async (filters: ProductFilters = {}) => {
    const params = new URLSearchParams();
    if (filters.gender) params.set('gender', filters.gender);
    if (filters.category) params.set('category', filters.category);
    if (filters.collection) params.set('collection', filters.collection);
    if (filters.sizes?.length) params.set('sizes', filters.sizes.join(','));
    if (filters.colors?.length) params.set('colors', filters.colors.join(','));
    if (filters.minPrice !== undefined) params.set('minPrice', String(filters.minPrice));
    if (filters.maxPrice !== undefined) params.set('maxPrice', String(filters.maxPrice));
    if (filters.sort) params.set('sort', filters.sort);
    if (filters.search) params.set('search', filters.search);
    if (filters.page) params.set('page', String(filters.page));
    if (filters.limit) params.set('limit', String(filters.limit));

    const { data } = await api.get<ApiResponse<ProductListData>>(
      `/products?${params.toString()}`
    );
    return data.data;
  },
  getProductBySlug: async (slug: string) => {
    const { data } = await api.get<ApiResponse<{ product: IProduct }>>(
      `/products/${slug}`
    );
    return data.data.product;
  },
  getRelatedProducts: async (id: string) => {
    const { data } = await api.get<ApiResponse<{ items: IProduct[] }>>(
      `/products/${id}/related`
    );
    return data.data.items;
  },
  getCategories: async (gender?: string) => {
    const qs = gender ? `?gender=${gender}` : '';
    const { data } = await api.get<ApiResponse<{ items: ICategory[] }>>(
      `/categories${qs}`
    );
    return data.data.items;
  },
  getCollections: async () => {
    const { data } = await api.get<ApiResponse<{ items: ICollection[] }>>(
      '/collections'
    );
    return data.data.items;
  },
  toggleWishlist: async (productId: string) => {
    const { data } = await api.post<
      ApiResponse<{ added: boolean; productIds: string[] }>
    >(`/wishlist/toggle/${productId}`);
    return data.data;
  },
  getWishlist: async () => {
    const { data } = await api.get<
      ApiResponse<{ items: Array<{ product: IProduct; addedAt: string }> }>
    >('/wishlist');
    return data.data.items;
  },
  createOrder: async (payload: {
    items: Array<{ product: string; variantSku: string; quantity: number }>;
    shippingAddress: {
      name: string;
      phone: string;
      street: string;
      city: string;
      state: string;
      postalCode: string;
      country?: string;
    };
    paymentMethod: 'cod' | 'razorpay';
    couponCode?: string;
  }) => {
    const { data } = await api.post<ApiResponse<{ order: IOrder }>>('/orders', payload);
    return data.data.order;
  },
  getMyOrders: async () => {
    const { data } = await api.get<ApiResponse<{ items: IOrder[] }>>('/orders/my-orders');
    return data.data.items;
  },
};
