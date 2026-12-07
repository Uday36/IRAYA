export const env = {
  apiUrl: import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1',
  razorpayKeyId: import.meta.env.VITE_RAZORPAY_KEY_ID || '',
  appName: 'IRAYA',
  currency: 'INR',
  currencySymbol: '₹',
} as const;
