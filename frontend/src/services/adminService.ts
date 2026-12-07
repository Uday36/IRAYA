import api from './api';
import type {
  ApiResponse,
  ICategory,
  ICollection,
  ICoupon,
  IHomepageCMS,
  IMediaAsset,
  IOrder,
  IProduct,
  IStoreSettings,
  IUser,
} from '@/types';

export interface DashboardSummary {
  totalProducts: number;
  publishedProducts: number;
  totalCustomers: number;
  totalOrders: number;
  totalRevenue: number;
  recentOrders: IOrder[];
  lowStockProducts: IProduct[];
}

export const adminService = {
  // Dashboard
  getDashboardSummary: async () => {
    const { data } = await api.get<ApiResponse<DashboardSummary>>(
      '/admin/dashboard/summary'
    );
    return data.data;
  },

  // Products
  listProducts: async (params: Record<string, string | number> = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).map(([k, v]) => [k, String(v)])
    ).toString();
    const { data } = await api.get<
      ApiResponse<{
        items: IProduct[];
        pagination: { total: number; page: number; limit: number; totalPages: number };
      }>
    >(`/admin/products?${qs}`);
    return data.data;
  },
  getProduct: async (id: string) => {
    const { data } = await api.get<ApiResponse<{ product: IProduct }>>(
      `/admin/products/${id}`
    );
    return data.data.product;
  },
  createProduct: async (payload: Record<string, unknown>) => {
    const { data } = await api.post<ApiResponse<{ product: IProduct }>>(
      '/admin/products',
      payload
    );
    return data.data.product;
  },
  updateProduct: async (id: string, payload: Record<string, unknown>) => {
    const { data } = await api.put<ApiResponse<{ product: IProduct }>>(
      `/admin/products/${id}`,
      payload
    );
    return data.data.product;
  },
  deleteProduct: async (id: string, hard = false) => {
    await api.delete(`/admin/products/${id}${hard ? '?hard=true' : ''}`);
  },
  togglePublish: async (id: string, isPublished?: boolean) => {
    const { data } = await api.patch<ApiResponse<{ product: IProduct }>>(
      `/admin/products/${id}/publish`,
      isPublished !== undefined ? { isPublished } : {}
    );
    return data.data.product;
  },
  toggleFeature: async (id: string, isFeatured?: boolean) => {
    const { data } = await api.patch<ApiResponse<{ product: IProduct }>>(
      `/admin/products/${id}/feature`,
      isFeatured !== undefined ? { isFeatured } : {}
    );
    return data.data.product;
  },
  uploadProductImages: async (files: File[], onProgress?: (pct: number) => void) => {
    const formData = new FormData();
    files.forEach((f) => formData.append('images', f));
    const { data } = await api.post<
      ApiResponse<{ images: Array<{ url: string; publicId: string }> }>
    >('/admin/products/upload-images', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (evt) => {
        if (onProgress && evt.total) {
          onProgress(Math.round((evt.loaded * 100) / evt.total));
        }
      },
    });
    return data.data.images;
  },

  // Categories
  listCategories: async () => {
    const { data } = await api.get<ApiResponse<{ items: ICategory[] }>>(
      '/admin/categories'
    );
    return data.data.items;
  },
  createCategory: async (payload: Partial<ICategory>) => {
    const { data } = await api.post<ApiResponse<{ category: ICategory }>>(
      '/admin/categories',
      payload
    );
    return data.data.category;
  },
  updateCategory: async (id: string, payload: Partial<ICategory>) => {
    const { data } = await api.put<ApiResponse<{ category: ICategory }>>(
      `/admin/categories/${id}`,
      payload
    );
    return data.data.category;
  },
  deleteCategory: async (id: string) => {
    await api.delete(`/admin/categories/${id}`);
  },

  // Collections
  listCollections: async () => {
    const { data } = await api.get<ApiResponse<{ items: ICollection[] }>>(
      '/admin/collections'
    );
    return data.data.items;
  },
  createCollection: async (payload: Partial<ICollection>) => {
    const { data } = await api.post<ApiResponse<{ collection: ICollection }>>(
      '/admin/collections',
      payload
    );
    return data.data.collection;
  },
  updateCollection: async (id: string, payload: Partial<ICollection>) => {
    const { data } = await api.put<ApiResponse<{ collection: ICollection }>>(
      `/admin/collections/${id}`,
      payload
    );
    return data.data.collection;
  },
  deleteCollection: async (id: string) => {
    await api.delete(`/admin/collections/${id}`);
  },

  // Inventory
  getLowStock: async () => {
    const { data } = await api.get<ApiResponse<{ items: IProduct[] }>>(
      '/admin/inventory/low-stock'
    );
    return data.data.items;
  },
  adjustStock: async (payload: {
    productId: string;
    variantSku: string;
    delta: number;
    type: 'stock_in' | 'stock_out' | 'adjustment';
    reason: string;
  }) => {
    const { data } = await api.post('/admin/inventory/adjust', payload);
    return data.data;
  },

  // Orders
  listOrders: async () => {
    const { data } = await api.get<ApiResponse<{ items: IOrder[] }>>('/admin/orders');
    return data.data.items;
  },
  updateOrderStatus: async (id: string, status: string, note?: string) => {
    const { data } = await api.patch<ApiResponse<{ order: IOrder }>>(
      `/admin/orders/${id}/status`,
      { status, note }
    );
    return data.data.order;
  },
  updateOrderShipping: async (
    id: string,
    payload: {
      provider?: string;
      trackingNumber?: string;
      trackingUrl?: string;
      dispatchDate?: string;
    }
  ) => {
    const { data } = await api.patch<ApiResponse<{ order: IOrder }>>(
      `/admin/orders/${id}/shipping`,
      payload
    );
    return data.data.order;
  },
  markCodCollected: async (id: string) => {
    const { data } = await api.patch<ApiResponse<{ order: IOrder }>>(
      `/admin/orders/${id}/cod-collected`
    );
    return data.data.order;
  },

  // Coupons
  listCoupons: async () => {
    const { data } = await api.get<ApiResponse<{ items: ICoupon[] }>>('/admin/coupons');
    return data.data.items;
  },
  createCoupon: async (payload: Partial<ICoupon>) => {
    const { data } = await api.post<ApiResponse<{ coupon: ICoupon }>>(
      '/admin/coupons',
      payload
    );
    return data.data.coupon;
  },
  toggleCoupon: async (id: string) => {
    const { data } = await api.patch<ApiResponse<{ coupon: ICoupon }>>(
      `/admin/coupons/${id}/toggle`
    );
    return data.data.coupon;
  },
  deleteCoupon: async (id: string) => {
    await api.delete(`/admin/coupons/${id}`);
  },

  // Customers
  listCustomers: async () => {
    const { data } = await api.get<ApiResponse<{ items: IUser[] }>>('/admin/customers');
    return data.data.items;
  },

  // Settings & Homepage CMS
  getSettings: async () => {
    const { data } = await api.get<ApiResponse<IStoreSettings>>('/admin/settings');
    return data.data;
  },
  updateSettings: async (payload: Partial<IStoreSettings>) => {
    const { data } = await api.put<ApiResponse<IStoreSettings>>(
      '/admin/settings',
      payload
    );
    return data.data;
  },
  updateHomepageCMS: async (payload: IHomepageCMS) => {
    const { data } = await api.patch<ApiResponse<IStoreSettings>>(
      '/admin/settings/homepage',
      payload
    );
    return data.data;
  },
  updateAnnouncementBar: async (payload: IStoreSettings['announcementBar']) => {
    const { data } = await api.patch<ApiResponse<IStoreSettings>>(
      '/admin/settings/announcement',
      payload
    );
    return data.data;
  },
  uploadCmsImage: async (file: File) => {
    const formData = new FormData();
    formData.append('image', file);
    const { data } = await api.post<ApiResponse<{ url: string; publicId: string }>>(
      '/admin/settings/upload-image',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return data.data;
  },

  // Admin Profile
  getProfile: async () => {
    const { data } = await api.get<ApiResponse<{ admin: IUser & { isActive: boolean } }>>(
      '/admin/profile'
    );
    return data.data.admin;
  },
  updateProfile: async (payload: { name: string; email: string }) => {
    const { data } = await api.put<ApiResponse<{ admin: IUser & { isActive: boolean } }>>(
      '/admin/profile',
      payload
    );
    return data.data.admin;
  },
  changePassword: async (payload: { currentPassword: string; newPassword: string }) => {
    const { data } = await api.patch<ApiResponse<{ token: string }>>(
      '/admin/profile/password',
      payload
    );
    return data.data;
  },
  // Media Library
  listMedia: async (resourceType?: 'image' | 'video') => {
    const qs = resourceType ? `?resourceType=${resourceType}` : '';
    const { data } = await api.get<ApiResponse<{ items: IMediaAsset[] }>>(
      `/admin/media${qs}`
    );
    return data.data.items;
  },
  uploadMediaImages: async (
    files: File[],
    folder = 'iraya/media',
    onProgress?: (pct: number) => void
  ) => {
    const formData = new FormData();
    formData.append('folder', folder);
    files.forEach((f) => formData.append('images', f));
    const { data } = await api.post<ApiResponse<{ assets: IMediaAsset[] }>>(
      '/admin/media/upload-images',
      formData,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          if (onProgress && evt.total) {
            onProgress(Math.round((evt.loaded * 100) / evt.total));
          }
        },
      }
    );
    return data.data.assets;
  },
  uploadMediaVideo: async (
    file: File,
    folder = 'iraya/videos',
    onProgress?: (pct: number) => void
  ) => {
    const formData = new FormData();
    formData.append('folder', folder);
    formData.append('video', file);
    const { data } = await api.post<ApiResponse<{ asset: IMediaAsset }>>(
      '/admin/media/upload-video',
      formData,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 120000,
        onUploadProgress: (evt) => {
          if (onProgress && evt.total) {
            onProgress(Math.round((evt.loaded * 100) / evt.total));
          }
        },
      }
    );
    return data.data.asset;
  },
  deleteMediaAsset: async (id: string) => {
    await api.delete(`/admin/media/${id}`);
  },
};
