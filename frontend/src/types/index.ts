export interface IAddress {
  _id?: string;
  label: 'Home' | 'Work' | 'Other';
  name: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export interface IUser {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'customer' | 'admin';
  addresses: IAddress[];
  createdAt: string;
}

export interface IProductVariant {
  _id?: string;
  size: string;
  color: string;
  colorHex?: string;
  sku: string;
  stock: number;
  reserved: number;
  sold: number;
  lowStockThreshold: number;
  isAvailable: boolean;
}

export interface IProductImage {
  _id?: string;
  url: string;
  publicId: string;
  alt?: string;
  order: number;
}

export interface ICategory {
  _id: string;
  name: string;
  slug: string;
  gender: 'men' | 'women' | 'unisex' | 'all';
  description?: string;
  sortOrder?: number;
  image?: { url: string; publicId: string };
  isActive: boolean;
}

export interface ICollection {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  gender: 'men' | 'women' | 'unisex' | 'all';
  image?: { url: string; publicId: string };
  isFeatured: boolean;
  isActive: boolean;
  sortOrder: number;
  seo?: { title?: string; description?: string };
}

export interface IProduct {
  _id: string;
  name: string;
  slug: string;
  sku: string;
  description: string;
  shortDescription?: string;
  gender: 'men' | 'women' | 'unisex';
  category: ICategory | string;
  collections?: (ICollection | string)[];
  subcategory?: string;
  price: number;
  originalPrice?: number;
  discountPercentage?: number;
  images: IProductImage[];
  mainImage: { url: string; publicId: string };
  variants: IProductVariant[];
  sizes: string[];
  colors: string[];
  isFeatured: boolean;
  isPublished: boolean;
  isActive: boolean;
  tags: string[];
  material?: string;
  careInstructions?: string;
  seo?: { title?: string; description?: string; keywords?: string[] };
  createdAt: string;
  updatedAt: string;
}

export interface ICartItem {
  _id?: string;
  product: IProduct | string;
  variantSku: string;
  size: string;
  color: string;
  quantity: number;
  price: number;
  productName: string;
  productImage: string;
}

export interface ICart {
  _id?: string;
  items: ICartItem[];
  subtotal: number;
  itemCount: number;
}

export type OrderFulfillmentStatus =
  | 'pending_payment'
  | 'confirmed'
  | 'processing'
  | 'packed'
  | 'shipped'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled'
  | 'return_requested'
  | 'returned'
  | 'refunded'
  | 'delivery_failed';

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded' | 'cod_pending';
export type PaymentMethod = 'razorpay' | 'cod';

export interface IOrderItem {
  product: string;
  productName: string;
  productImage: string;
  variantSku: string;
  size: string;
  color: string;
  quantity: number;
  price: number;
  totalPrice: number;
}

export interface IOrder {
  _id: string;
  orderNumber: string;
  items: IOrderItem[];
  shippingAddress: IAddress;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  fulfillmentStatus: OrderFulfillmentStatus;
  subtotal: number;
  shippingCost: number;
  discount: number;
  total: number;
  coupon?: { code: string; discount: number };
  shipping?: {
    provider?: string;
    trackingNumber?: string;
    trackingUrl?: string;
    dispatchDate?: string;
    deliveryDate?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface ProductFilters {
  gender?: string;
  category?: string;
  collection?: string;
  sizes?: string[];
  colors?: string[];
  minPrice?: number;
  maxPrice?: number;
  sort?: 'newest' | 'price_asc' | 'price_desc';
  page?: number;
  limit?: number;
  search?: string;
  featured?: boolean;
}

export interface ICategoryShowcaseItem {
  title: string;
  subtitle?: string;
  imageUrl: string;
  imagePublicId?: string;
  link: string;
}

export interface IHomepageCMS {
  hero: {
    eyebrow?: string;
    heading: string;
    subheading?: string;
    mediaType?: 'image' | 'video';
    desktopImageUrl: string;
    desktopImagePublicId?: string;
    mobileImageUrl?: string;
    mobileImagePublicId?: string;
    videoUrl?: string;
    videoPublicId?: string;
    videoPosterUrl?: string;
    primaryCtaLabel: string;
    primaryCtaLink: string;
    secondaryCtaLabel?: string;
    secondaryCtaLink?: string;
  };
  featuredSection: {
    eyebrow?: string;
    heading: string;
    subheading?: string;
    viewAllLabel?: string;
    viewAllLink?: string;
  };
  categoryShowcase: ICategoryShowcaseItem[];
  promotionalSection: {
    enabled: boolean;
    eyebrow?: string;
    heading?: string;
    description?: string;
    mediaType?: 'image' | 'video';
    imageUrl?: string;
    imagePublicId?: string;
    videoUrl?: string;
    videoPublicId?: string;
    videoPosterUrl?: string;
    ctaLabel?: string;
    ctaLink?: string;
  };
  editorialSection: {
    eyebrow?: string;
    heading: string;
    body: string;
    imageUrl?: string;
    imagePublicId?: string;
    ctaLabel?: string;
    ctaLink?: string;
  };
  newsletterSection: {
    enabled: boolean;
    heading: string;
    subheading?: string;
    buttonLabel: string;
  };
}

export interface IStoreSettings {
  announcementBar: {
    enabled: boolean;
    text?: string;
    link?: string;
    bgColor?: string;
    textColor?: string;
  };
  homepage: IHomepageCMS;
  socialLinks: {
    instagram?: string;
    facebook?: string;
    twitter?: string;
    pinterest?: string;
    youtube?: string;
  };
  currency: string;
  currencySymbol: string;
  freeShippingAbove?: number;
  metaTitle?: string;
  metaDescription?: string;
}

export interface ICoupon {
  _id: string;
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  minOrderAmount: number;
  maxDiscount?: number;
  usageLimit?: number;
  usedCount: number;
  expiresAt?: string;
  isActive: boolean;
  description?: string;
}

export interface IMediaAsset {
  _id: string;
  url: string;
  publicId: string;
  resourceType: 'image' | 'video';
  format?: string;
  width?: number;
  height?: number;
  bytes?: number;
  duration?: number;
  thumbnailUrl?: string;
  folder: string;
  originalFilename?: string;
  inUse?: boolean;
  createdAt: string;
}
