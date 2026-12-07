import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { Pencil, Trash2 } from 'lucide-react';
import { adminService } from '@/services/adminService';
import type { ICategory, IProduct } from '@/types';
import { formatPrice } from '@/utils';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

const AdminProductsPage: React.FC = () => {
  const [products, setProducts] = useState<IProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const loadProducts = async (q = '') => {
    setLoading(true);
    try {
      const res = await adminService.listProducts(q ? { search: q, limit: 50 } : { limit: 50 });
      setProducts(res.items);
    } catch {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    adminService
      .listProducts({ limit: 50 })
      .then((res) => {
        if (active) setProducts(res.items);
      })
      .catch(() => toast.error('Failed to load products'))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleTogglePublish = async (p: IProduct) => {
    try {
      const updated = await adminService.togglePublish(p._id, !p.isPublished);
      setProducts((prev) => prev.map((item) => (item._id === p._id ? updated : item)));
      toast.success(updated.isPublished ? 'Published to storefront' : 'Unpublished');
    } catch {
      toast.error('Failed to update publish status');
    }
  };

  const handleToggleFeature = async (p: IProduct) => {
    try {
      const updated = await adminService.toggleFeature(p._id, !p.isFeatured);
      setProducts((prev) => prev.map((item) => (item._id === p._id ? updated : item)));
      toast.success(updated.isFeatured ? 'Marked as featured' : 'Removed from featured');
    } catch {
      toast.error('Failed to update featured status');
    }
  };

  const handleArchive = async (p: IProduct) => {
    if (!window.confirm(`Archive "${p.name}"? It will be hidden from the storefront.`)) return;
    try {
      await adminService.deleteProduct(p._id);
      setProducts((prev) => prev.filter((item) => item._id !== p._id));
      toast.success('Product archived');
    } catch {
      toast.error('Failed to archive product');
    }
  };

  return (
    <>
      <Helmet>
        <title>Products — Admin | IRAYA</title>
      </Helmet>

      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-light" style={{ fontFamily: 'var(--font-serif)' }}>
              Products
            </h1>
            <p className="text-xs text-[#77736D] mt-1">
              Manage catalogue, variants, pricing, and storefront visibility.
            </p>
          </div>
          <Link
            to="/admin/products/new"
            className="px-6 py-3 bg-[#242321] text-[#F7F5F0] text-xs tracking-widest uppercase self-start"
          >
            + Add Product
          </Link>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadProducts(search);
          }}
          className="flex gap-2 max-w-md"
        >
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or SKU..."
            className="flex-1 px-4 py-2.5 bg-white border border-[#DEDAD2] text-sm"
          />
          <button
            type="submit"
            className="px-5 py-2.5 bg-[#242321] text-[#F7F5F0] text-xs tracking-widest uppercase"
          >
            Search
          </button>
        </form>

        {loading ? (
          <div className="py-20 flex justify-center">
            <LoadingSpinner size="lg" />
          </div>
        ) : (
          <div className="bg-white border border-[#DEDAD2] overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#EEEAE3] text-[11px] uppercase tracking-wider text-[#77736D]">
                <tr>
                  <th className="p-4">Product</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Stock</th>
                  <th className="p-4">Published</th>
                  <th className="p-4">Featured</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEEAE3]">
                {products.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-10 text-center text-[#77736D]">
                      No products found. Create your first product to populate the storefront.
                    </td>
                  </tr>
                ) : (
                  products.map((p) => {
                    const totalStock = p.variants?.reduce(
                      (sum, v) => sum + Math.max(0, v.stock - v.reserved),
                      0
                    );
                    const catName =
                      typeof p.category === 'object'
                        ? (p.category as ICategory)?.name
                        : '—';
                    return (
                      <tr key={p._id} className="hover:bg-[#F7F5F0]/60">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-11 h-14 bg-[#EEEAE3] shrink-0 overflow-hidden">
                              {(p.mainImage?.url || p.images?.[0]?.url) && (
                                <img
                                  src={p.mainImage?.url || p.images[0].url}
                                  alt={p.name}
                                  className="w-full h-full object-cover"
                                />
                              )}
                            </div>
                            <div>
                              <p className="font-medium text-[#252525]">{p.name}</p>
                              <p className="text-xs text-[#77736D]">
                                {p.sku} · {p.gender}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 text-[#77736D]">{catName}</td>
                        <td className="p-4 font-medium">{formatPrice(p.price)}</td>
                        <td className="p-4">{totalStock}</td>
                        <td className="p-4">
                          <button
                            type="button"
                            onClick={() => handleTogglePublish(p)}
                            className={`px-3 py-1 text-[10px] uppercase tracking-wider border ${
                              p.isPublished
                                ? 'bg-[#27AE60]/10 text-[#27AE60] border-[#27AE60]/30'
                                : 'bg-[#EEEAE3] text-[#77736D] border-[#DEDAD2]'
                            }`}
                          >
                            {p.isPublished ? 'Published' : 'Draft'}
                          </button>
                        </td>
                        <td className="p-4">
                          <button
                            type="button"
                            onClick={() => handleToggleFeature(p)}
                            className={`px-3 py-1 text-[10px] uppercase tracking-wider border ${
                              p.isFeatured
                                ? 'bg-[#A88B70]/15 text-[#A88B70] border-[#A88B70]/40'
                                : 'bg-white text-[#77736D] border-[#DEDAD2]'
                            }`}
                          >
                            {p.isFeatured ? 'Featured' : 'Standard'}
                          </button>
                        </td>
                        <td className="p-4 text-right">
                          <div className="inline-flex items-center gap-3">
                            <Link
                              to={`/admin/products/${p._id}/edit`}
                              className="text-[#252525] hover:text-[#A88B70]"
                              aria-label="Edit product"
                            >
                              <Pencil size={16} />
                            </Link>
                            <button
                              type="button"
                              onClick={() => handleArchive(p)}
                              className="text-[#77736D] hover:text-[#C0392B]"
                              aria-label="Archive product"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
};

export default AdminProductsPage;
