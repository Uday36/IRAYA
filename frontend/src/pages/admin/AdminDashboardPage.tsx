import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { adminService, type DashboardSummary } from '@/services/adminService';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { formatPrice } from '@/utils';

const AdminDashboardPage: React.FC = () => {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService
      .getDashboardSummary()
      .then(setSummary)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="py-20 flex justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const stats = [
    { label: 'Paid Revenue', value: formatPrice(summary?.totalRevenue || 0) },
    { label: 'Total Orders', value: String(summary?.totalOrders || 0) },
    {
      label: 'Published / Active Products',
      value: `${summary?.publishedProducts || 0} / ${summary?.totalProducts || 0}`,
    },
    { label: 'Customers', value: String(summary?.totalCustomers || 0) },
  ];

  return (
    <>
      <Helmet>
        <title>Admin Overview — IRAYA</title>
      </Helmet>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-light" style={{ fontFamily: 'var(--font-serif)' }}>
            Dashboard Overview
          </h1>
          <Link
            to="/admin/products/new"
            className="px-5 py-2.5 bg-[#242321] text-[#F7F5F0] text-xs tracking-widest uppercase"
          >
            + New Product
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((s) => (
            <div key={s.label} className="bg-white border border-[#DEDAD2] p-6">
              <p className="text-xs tracking-widest uppercase text-[#77736D] mb-2">
                {s.label}
              </p>
              <p className="text-2xl font-medium text-[#252525]">{s.value}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-[#DEDAD2] p-6">
            <h2 className="text-xl font-light mb-4" style={{ fontFamily: 'var(--font-serif)' }}>
              Recent Orders
            </h2>
            {(summary?.recentOrders?.length ?? 0) === 0 ? (
              <p className="text-sm text-[#77736D]">No orders recorded yet.</p>
            ) : (
              <div className="divide-y divide-[#EEEAE3]">
                {summary!.recentOrders.map((o) => (
                  <div key={o._id} className="py-3 flex items-center justify-between text-sm">
                    <div>
                      <p className="font-medium">{o.orderNumber}</p>
                      <p className="text-xs text-[#77736D] uppercase">
                        {o.fulfillmentStatus.replace(/_/g, ' ')}
                      </p>
                    </div>
                    <span className="font-medium">{formatPrice(o.total)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white border border-[#DEDAD2] p-6">
            <h2 className="text-xl font-light mb-4" style={{ fontFamily: 'var(--font-serif)' }}>
              Low Stock Alerts
            </h2>
            {(summary?.lowStockProducts?.length ?? 0) === 0 ? (
              <p className="text-sm text-[#77736D]">All variants are adequately stocked.</p>
            ) : (
              <div className="divide-y divide-[#EEEAE3]">
                {summary!.lowStockProducts.map((p) => (
                  <div key={p._id} className="py-3 flex items-center justify-between text-sm">
                    <div>
                      <p className="font-medium">{p.name}</p>
                      <p className="text-xs text-[#77736D]">SKU: {p.sku}</p>
                    </div>
                    <Link
                      to={`/admin/products/${p._id}/edit`}
                      className="text-xs uppercase tracking-wider text-[#A88B70] underline"
                    >
                      Restock
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminDashboardPage;
