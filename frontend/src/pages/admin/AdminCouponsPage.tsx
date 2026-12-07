import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { Trash2 } from 'lucide-react';
import { adminService } from '@/services/adminService';
import type { ICoupon } from '@/types';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

const AdminCouponsPage: React.FC = () => {
  const [coupons, setCoupons] = useState<ICoupon[]>([]);
  const [code, setCode] = useState('');
  const [type, setType] = useState<'percentage' | 'fixed'>('percentage');
  const [value, setValue] = useState('10');
  const [minOrderAmount, setMinOrderAmount] = useState('0');

  const load = () => {
    adminService.listCoupons().then(setCoupons).catch(() => {});
  };
  useEffect(load, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminService.createCoupon({
        code: code.toUpperCase(),
        type,
        value: Number(value),
        minOrderAmount: Number(minOrderAmount),
      });
      toast.success('Coupon created');
      setCode('');
      load();
    } catch {
      toast.error('Failed to create coupon');
    }
  };

  return (
    <>
      <Helmet>
        <title>Coupons — Admin | IRAYA</title>
      </Helmet>
      <div className="space-y-8 max-w-4xl">
        <h1 className="text-3xl font-light" style={{ fontFamily: 'var(--font-serif)' }}>
          Coupons
        </h1>

        <form onSubmit={handleCreate} className="bg-white border border-[#DEDAD2] p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Input
              label="Code"
              required
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="IRAYA10"
            />
            <div>
              <label className="block text-xs font-medium tracking-wider uppercase text-[#77736D] mb-1.5">
                Type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as 'percentage' | 'fixed')}
                className="w-full px-4 py-3 bg-white border border-[#DEDAD2] text-sm"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed (INR)</option>
              </select>
            </div>
            <Input label="Value" type="number" required value={value} onChange={(e) => setValue(e.target.value)} />
            <Input
              label="Min Order (INR)"
              type="number"
              value={minOrderAmount}
              onChange={(e) => setMinOrderAmount(e.target.value)}
            />
          </div>
          <Button type="submit">Create Coupon</Button>
        </form>

        <div className="bg-white border border-[#DEDAD2] divide-y divide-[#EEEAE3]">
          {coupons.map((c) => (
            <div key={c._id} className="p-4 flex items-center justify-between">
              <div>
                <p className="font-medium text-sm">{c.code}</p>
                <p className="text-xs text-[#77736D]">
                  {c.type === 'percentage' ? `${c.value}% off` : `₹${c.value} off`} · Min ₹
                  {c.minOrderAmount} · Used {c.usedCount}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={async () => {
                    await adminService.toggleCoupon(c._id);
                    load();
                  }}
                  className="text-xs uppercase tracking-wider underline"
                >
                  {c.isActive ? 'Active' : 'Inactive'}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await adminService.deleteCoupon(c._id);
                    load();
                  }}
                  className="text-[#77736D] hover:text-[#C0392B]"
                  aria-label="Delete coupon"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default AdminCouponsPage;
