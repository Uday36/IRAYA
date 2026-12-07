import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { adminService } from '@/services/adminService';
import type { IOrder } from '@/types';
import { formatPrice } from '@/utils';

const STATUSES = [
  'pending_payment',
  'confirmed',
  'processing',
  'packed',
  'shipped',
  'out_for_delivery',
  'delivered',
  'cancelled',
  'return_requested',
  'returned',
  'refunded',
  'delivery_failed',
];

const AdminOrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<IOrder[]>([]);

  const load = () => {
    adminService.listOrders().then(setOrders).catch(() => {});
  };
  useEffect(load, []);

  const handleStatus = async (id: string, status: string) => {
    try {
      await adminService.updateOrderStatus(id, status);
      toast.success('Order status updated');
      load();
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleMarkCod = async (id: string) => {
    try {
      await adminService.markCodCollected(id);
      toast.success('COD marked as paid');
      load();
    } catch {
      toast.error('Failed to update COD status');
    }
  };

  return (
    <>
      <Helmet>
        <title>Orders — Admin | IRAYA</title>
      </Helmet>
      <div className="space-y-6">
        <h1 className="text-3xl font-light" style={{ fontFamily: 'var(--font-serif)' }}>
          Orders & Fulfilment
        </h1>

        <div className="bg-white border border-[#DEDAD2] overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#EEEAE3] text-[11px] uppercase tracking-wider text-[#77736D]">
              <tr>
                <th className="p-4">Order</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Total</th>
                <th className="p-4">Payment</th>
                <th className="p-4">Fulfilment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEEAE3]">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-10 text-center text-[#77736D]">
                    No orders yet.
                  </td>
                </tr>
              ) : (
                orders.map((o) => (
                  <tr key={o._id}>
                    <td className="p-4 font-medium">{o.orderNumber}</td>
                    <td className="p-4">{o.shippingAddress?.name}</td>
                    <td className="p-4 font-medium">{formatPrice(o.total)}</td>
                    <td className="p-4">
                      <span className="uppercase text-xs">
                        {o.paymentMethod} · {o.paymentStatus}
                      </span>
                      {o.paymentMethod === 'cod' && o.paymentStatus !== 'paid' && (
                        <button
                          type="button"
                          onClick={() => handleMarkCod(o._id)}
                          className="block mt-1 text-[10px] uppercase tracking-wider text-[#A88B70] underline"
                        >
                          Confirm COD Collected
                        </button>
                      )}
                    </td>
                    <td className="p-4">
                      <select
                        value={o.fulfillmentStatus}
                        onChange={(e) => handleStatus(o._id, e.target.value)}
                        className="px-3 py-1.5 border border-[#DEDAD2] bg-white text-xs uppercase"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s.replace(/_/g, ' ')}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

export default AdminOrdersPage;
