import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { useAppSelector } from '@/hooks/useAppSelector';
import { useAppDispatch } from '@/hooks/useAppDispatch';
import { clearCart, selectCartSubtotal } from '@/store/slices/cartSlice';
import { storeService } from '@/services/storeService';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { formatPrice } from '@/utils';
import { ROUTES } from '@/constants';

const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const items = useAppSelector((state) => state.cart.items);
  const subtotal = useAppSelector(selectCartSubtotal);
  const { user } = useAppSelector((state) => state.auth);

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'razorpay'>('cod');
  const [submitting, setSubmitting] = useState(false);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      toast.error('Your bag is empty');
      return;
    }
    setSubmitting(true);
    try {
      const order = await storeService.createOrder({
        items: items.map((i) => ({
          product: typeof i.product === 'string' ? i.product : i.product._id,
          variantSku: i.variantSku,
          quantity: i.quantity,
        })),
        shippingAddress: {
          name,
          phone,
          street,
          city,
          state: stateName,
          postalCode,
          country: 'India',
        },
        paymentMethod,
        couponCode: couponCode.trim() || undefined,
      });
      dispatch(clearCart());
      toast.success(`Order ${order.orderNumber} placed`);
      navigate(ROUTES.ACCOUNT);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Unable to place order';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Checkout — IRAYA</title>
      </Helmet>
      <div className="container-iraya py-12 md:py-16">
        <h1
          className="text-3xl md:text-4xl font-light pb-6 border-b border-[#DEDAD2] mb-8"
          style={{ fontFamily: 'var(--font-serif)' }}
        >
          Checkout
        </h1>

        <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 bg-white border border-[#DEDAD2] p-6 md:p-8 space-y-5">
            <h2 className="text-xl font-light mb-2" style={{ fontFamily: 'var(--font-serif)' }}>
              Shipping Address
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label="Full Name" required value={name} onChange={(e) => setName(e.target.value)} />
              <Input label="Phone" required value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <Input label="Street Address" required value={street} onChange={(e) => setStreet(e.target.value)} />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input label="City" required value={city} onChange={(e) => setCity(e.target.value)} />
              <Input label="State" required value={stateName} onChange={(e) => setStateName(e.target.value)} />
              <Input label="Postal Code" required value={postalCode} onChange={(e) => setPostalCode(e.target.value)} />
            </div>

            <div className="pt-4 border-t border-[#EEEAE3]">
              <h3 className="text-xs tracking-widest uppercase text-[#77736D] mb-3 font-sans">
                Payment Method
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex items-center gap-3 p-4 border border-[#DEDAD2] cursor-pointer">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                  />
                  <span className="text-sm">Cash on Delivery (COD)</span>
                </label>
                <label className="flex items-center gap-3 p-4 border border-[#DEDAD2] cursor-pointer">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'razorpay'}
                    onChange={() => setPaymentMethod('razorpay')}
                  />
                  <span className="text-sm">Online Payment (Razorpay)</span>
                </label>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-[#DEDAD2] p-6 md:p-8 h-fit space-y-5">
            <h2 className="text-xl font-light" style={{ fontFamily: 'var(--font-serif)' }}>
              Summary ({items.length} items)
            </h2>
            <div className="divide-y divide-[#EEEAE3] max-h-60 overflow-y-auto">
              {items.map((i) => (
                <div key={i.variantSku} className="py-3 flex justify-between text-sm">
                  <span>
                    {i.productName} ({i.size}, {i.color}) × {i.quantity}
                  </span>
                  <span>{formatPrice(i.price * i.quantity)}</span>
                </div>
              ))}
            </div>
            <Input
              label="Coupon Code (Optional)"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              placeholder="IRAYA10"
            />
            <div className="flex justify-between text-base font-medium pt-3 border-t border-[#DEDAD2]">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <Button type="submit" fullWidth size="lg" isLoading={submitting}>
              Place Order
            </Button>
          </div>
        </form>
      </div>
    </>
  );
};

export default CheckoutPage;
