import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { adminService } from '@/services/adminService';
import type { IProduct } from '@/types';
import { Button } from '@/components/ui/Button';

const AdminInventoryPage: React.FC = () => {
  const [products, setProducts] = useState<IProduct[]>([]);
  const [deltaMap, setDeltaMap] = useState<Record<string, string>>({});

  const load = () => {
    adminService
      .listProducts({ limit: 50 })
      .then((res) => setProducts(res.items))
      .catch(() => {});
  };
  useEffect(load, []);

  const handleAdjust = async (productId: string, variantSku: string) => {
    const raw = Number(deltaMap[variantSku]);
    if (!raw || Number.isNaN(raw)) {
      toast.error('Enter a non-zero quantity adjustment (e.g. 5 or -2)');
      return;
    }
    try {
      await adminService.adjustStock({
        productId,
        variantSku,
        delta: raw,
        type: raw > 0 ? 'stock_in' : 'stock_out',
        reason: 'Admin manual inventory adjustment',
      });
      toast.success(`Adjusted ${variantSku} by ${raw}`);
      setDeltaMap((prev) => ({ ...prev, [variantSku]: '' }));
      load();
    } catch {
      toast.error('Failed to adjust stock');
    }
  };

  return (
    <>
      <Helmet>
        <title>Inventory — Admin | IRAYA</title>
      </Helmet>
      <div className="space-y-6">
        <h1 className="text-3xl font-light" style={{ fontFamily: 'var(--font-serif)' }}>
          Inventory Management
        </h1>

        <div className="bg-white border border-[#DEDAD2] overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#EEEAE3] text-[11px] uppercase tracking-wider text-[#77736D]">
              <tr>
                <th className="p-4">Product</th>
                <th className="p-4">Variant SKU</th>
                <th className="p-4">Size / Colour</th>
                <th className="p-4">Total</th>
                <th className="p-4">Reserved</th>
                <th className="p-4">Available</th>
                <th className="p-4">Adjust (+/-)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEEAE3]">
              {products.flatMap((p) =>
                p.variants.map((v) => {
                  const available = Math.max(0, v.stock - v.reserved);
                  const low = available <= (v.lowStockThreshold ?? 5);
                  return (
                    <tr key={v.sku}>
                      <td className="p-4 font-medium">{p.name}</td>
                      <td className="p-4 text-xs text-[#77736D]">{v.sku}</td>
                      <td className="p-4">
                        {v.size} / {v.color}
                      </td>
                      <td className="p-4">{v.stock}</td>
                      <td className="p-4">{v.reserved}</td>
                      <td className={`p-4 font-medium ${low ? 'text-[#C0392B]' : ''}`}>
                        {available} {low ? '(Low)' : ''}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            value={deltaMap[v.sku] || ''}
                            onChange={(e) =>
                              setDeltaMap((prev) => ({ ...prev, [v.sku]: e.target.value }))
                            }
                            placeholder="+/-"
                            className="w-20 px-2.5 py-1.5 border border-[#DEDAD2] text-xs"
                          />
                          <Button
                            size="sm"
                            onClick={() => handleAdjust(p._id, v.sku)}
                          >
                            Apply
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

export default AdminInventoryPage;
