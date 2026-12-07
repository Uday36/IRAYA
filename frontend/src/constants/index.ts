export const ROUTES = {
  HOME: '/',
  SHOP: '/shop',
  NEW_ARRIVALS: '/new-arrivals',
  WOMEN: '/women',
  MEN: '/men',
  ACCESSORIES: '/accessories',
  COLLECTIONS: '/collections',
  PRODUCT: (slug: string) => `/product/${slug}`,
  SEARCH: '/search',
  CART: '/cart',
  CHECKOUT: '/checkout',
  ORDER_SUCCESS: '/order/success',
  WISHLIST: '/wishlist',
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  FORGOT_PASSWORD: '/auth/forgot-password',
  RESET_PASSWORD: '/auth/reset-password',
  ACCOUNT: '/account',
  PROFILE: '/account/profile',
  ADDRESSES: '/account/addresses',
  ORDERS: '/account/orders',
  ORDER_DETAIL: (id: string) => `/account/orders/${id}`,
  ABOUT: '/about',
  CONTACT: '/contact',
  FAQ: '/faq',
  PRIVACY: '/privacy-policy',
  TERMS: '/terms-and-conditions',
  SHIPPING_POLICY: '/shipping-policy',
  RETURNS_POLICY: '/returns-policy',
  ADMIN: '/admin',
  ADMIN_PRODUCTS: '/admin/products',
  ADMIN_ORDERS: '/admin/orders',
  ADMIN_CUSTOMERS: '/admin/customers',
  ADMIN_INVENTORY: '/admin/inventory',
  ADMIN_COUPONS: '/admin/coupons',
  ADMIN_SETTINGS: '/admin/settings',
} as const;

export const SIZES = {
  CLOTHING: ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'],
  NUMERIC: ['28', '30', '32', '34', '36', '38', '40'],
} as const;

export const GENDER_OPTIONS = [
  { value: 'women', label: 'Women' },
  { value: 'men', label: 'Men' },
  { value: 'unisex', label: 'Unisex' },
] as const;

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
] as const;

export const FEATURED_PRODUCTS_LIMIT = 10;

export const NAV_LINKS = [
  { label: 'New Arrivals', href: ROUTES.NEW_ARRIVALS },
  { label: 'Women', href: ROUTES.WOMEN },
  { label: 'Men', href: ROUTES.MEN },
  { label: 'Accessories', href: ROUTES.ACCESSORIES },
  { label: 'Collections', href: ROUTES.COLLECTIONS },
] as const;
