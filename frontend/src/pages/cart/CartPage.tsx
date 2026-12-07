import React from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Trash2 } from 'lucide-react';
import { useAppSelector } from '@/hooks/useAppSelector';
import { useAppDispatch } from '@/hooks/useAppDispatch';
import {
  clearCart,
  removeFromCart,
  selectCartSubtotal,
  updateQuantity,
} from '@/store/slices/cartSlice';
import { formatPrice } from '@/utils';
import { ROUTES } from '@/constants';

const CartPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const items = useAppSelector((state) => state.cart.items);
  const subtotal = useAppSelector(selectCartSubtotal);

  return (
    <>
      <Helmet>
        <title>Shopping Bag — IRAYA</title>
      </Helmet>
      <div className="container-iraya py-12 md:py-16">
        <div className="flex items-end justify-between pb-6 border-b border-[#DEDAD2] mb-8">
          <h1 className="text-3xl md:text-4xl font-light" style={{ fontFamily: 'var(--font-serif)' }}>
            Shopping Bag
          </h1>
          {items.length > 0 && (
            <button
              type="button"
              onClick={() => dispatch(clearCart())}
              className="text-xs uppercase tracking-wider text-[#77736D] hover:text-[#252525]"
            >
              Clear Bag
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="py-20 bg-white border border-[#DEDAD2] text-center px-6">
            <p className="text-sm text-[#77736D] mb-6">Your shopping bag is empty.</p>
            <Link
              to={ROUTES.SHOP}
              className="inline-block px-8 py-3.5 bg-[#242321] text-[#F7F5F0] text-xs tracking-widest uppercase"
            >
              Explore Collection
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-8 min-w-0 divide-y divide-[#DEDAD2] bg-white border border-[#DEDAD2] p-4 sm:p-6">
              {items.map((item) => (
                <div key={item.variantSku} className="py-5 first:pt-0 last:pb-0 flex gap-5">
                  <div className="w-24 aspect-[4/5] bg-[#EEEAE3] shrink-0 overflow-hidden">
                    {item.productImage && (
                      <img
                        src={item.productImage}
                        alt={item.productName}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <div className="flex-1 flex flex-col justify-between">
                    <div className="flex justify-between gap-4">
                      <div>
                        <h3 className="text-sm font-medium text-[#252525]">
                          {item.productName}
                        </h3>
                        <p className="text-xs text-[#77736D] mt-1">
                          Size: {item.size} · Colour: {item.color}
                        </p>
                      </div>
                      <span className="text-sm font-medium">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between mt-4">
                      <div className="flex items-center border border-[#DEDAD2]">
                        <button
                          type="button"
                          onClick={() =>
                            dispatch(
                              updateQuantity({
                                variantSku: item.variantSku,
                                quantity: Math.max(1, item.quantity - 1),
                              })
                            )
                          }
                          className="px-3 py-1 text-xs"
                        >
                          −
                        </button>
                        <span className="px-3 text-xs">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() =>
                            dispatch(
                              updateQuantity({
                                variantSku: item.variantSku,
                                quantity: item.quantity + 1,
                              })
                            )
                          }
                          className="px-3 py-1 text-xs"
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => dispatch(removeFromCart(item.variantSku))}
                        className="text-[#77736D] hover:text-[#C0392B]"
                        aria-label="Remove item"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-4 min-w-0 bg-white border border-[#DEDAD2] p-4 sm:p-6 h-fit">
              <h2 className="text-lg font-light mb-4" style={{ fontFamily: 'var(--font-serif)' }}>
                Order Summary
              </h2>
              <div className="flex justify-between text-sm py-3 border-b border-[#EEEAE3]">
                <span className="text-[#77736D]">Subtotal</span>
                <span className="font-medium">{formatPrice(subtotal)}</span>
              </div>
              <p className="text-xs text-[#77736D] mt-3 mb-6">
                Shipping and discounts are calculated at checkout.
              </p>
              <Link
                to={ROUTES.CHECKOUT}
                className="block w-full text-center py-4 bg-[#242321] text-[#F7F5F0] text-xs tracking-widest uppercase hover:bg-[#3A3835]"
              >
                Proceed to Checkout
              </Link>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default CartPage;
