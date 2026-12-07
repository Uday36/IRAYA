import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { useAppSelector } from '@/hooks/useAppSelector';
import { useAppDispatch } from '@/hooks/useAppDispatch';
import { logout } from '@/store/slices/authSlice';
import { authService, storeService } from '@/services/storeService';
import type { IOrder } from '@/types';
import { formatPrice } from '@/utils';
import { ROUTES } from '@/constants';
import { Button } from '@/components/ui/Button';

const AccountPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAppSelector((state) => state.auth);
  const [orders, setOrders] = useState<IOrder[]>([]);

  useEffect(() => {
    storeService.getMyOrders().then(setOrders).catch(() => {});
  }, []);

  const handleLogout = async () => {
    await authService.logout().catch(() => {});
    dispatch(logout());
    toast.success('Signed out');
    navigate(ROUTES.HOME);
  };

  return (
    <>
      <Helmet>
        <title>My Account — IRAYA</title>
      </Helmet>
      <div className="container-iraya py-12 md:py-16">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#DEDAD2] mb-10">
          <div>
            <p className="text-xs tracking-widest uppercase text-[#77736D] mb-1">Account</p>
            <h1 className="text-3xl font-light" style={{ fontFamily: 'var(--font-serif)' }}>
              {user?.name}
            </h1>
            <p className="text-sm text-[#77736D]">{user?.email}</p>
          </div>
          <div className="flex gap-3">
            {user?.role === 'admin' && (
              <Link
                to={ROUTES.ADMIN}
                className="px-6 py-3 bg-[#A88B70] text-white text-xs tracking-widest uppercase hover:bg-[#977B61]"
              >
                Open Admin CMS
              </Link>
            )}
            <Button variant="outline" onClick={handleLogout}>
              Sign Out
            </Button>
          </div>
        </div>

        <h2 className="text-2xl font-light mb-5" style={{ fontFamily: 'var(--font-serif)' }}>
          Order History
        </h2>

        {orders.length === 0 ? (
          <div className="p-10 bg-white border border-[#DEDAD2] text-sm text-[#77736D]">
            You have not placed any orders yet.
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order._id}
                className="bg-white border border-[#DEDAD2] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <p className="text-sm font-medium text-[#252525]">{order.orderNumber}</p>
                  <p className="text-xs text-[#77736D] mt-1">
                    {new Date(order.createdAt).toLocaleDateString()} · {order.items.length} item(s) ·{' '}
                    <span className="uppercase">{order.fulfillmentStatus.replace(/_/g, ' ')}</span>
                  </p>
                </div>
                <div className="text-sm font-medium">{formatPrice(order.total)}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default AccountPage;
