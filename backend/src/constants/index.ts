export const ORDER_STATUS = {
  PENDING_PAYMENT: 'pending_payment',
  CONFIRMED: 'confirmed',
  PROCESSING: 'processing',
  PACKED: 'packed',
  SHIPPED: 'shipped',
  OUT_FOR_DELIVERY: 'out_for_delivery',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
  RETURN_REQUESTED: 'return_requested',
  RETURNED: 'returned',
  REFUNDED: 'refunded',
  DELIVERY_FAILED: 'delivery_failed',
} as const;

export const PAYMENT_STATUS = {
  PENDING: 'pending',
  PAID: 'paid',
  FAILED: 'failed',
  REFUNDED: 'refunded',
  COD_PENDING: 'cod_pending',
} as const;

export const PAYMENT_METHOD = {
  RAZORPAY: 'razorpay',
  COD: 'cod',
} as const;

export const USER_ROLES = {
  CUSTOMER: 'customer',
  ADMIN: 'admin',
} as const;

export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
};

export type OrderStatusType = typeof ORDER_STATUS[keyof typeof ORDER_STATUS];
export type PaymentStatusType = typeof PAYMENT_STATUS[keyof typeof PAYMENT_STATUS];
export type PaymentMethodType = typeof PAYMENT_METHOD[keyof typeof PAYMENT_METHOD];
export type UserRoleType = typeof USER_ROLES[keyof typeof USER_ROLES];
