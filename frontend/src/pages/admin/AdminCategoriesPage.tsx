import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { Trash2 } from 'lucide-react';
import { adminService } from '@/services/adminService';
import type { ICategory } from '@/types';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

const AdminCategoriesPage: React.FC = () => {
  const [categories, setCategories] = useState<ICategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [name, setName] = useState('');
  const [gender, setGender] = useState<'all' | 'women' | 'men' | 'unisex'>('all');
  const [description, setDescription] = useState('');

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const items = await adminService.listCategories();
      setCategories(items);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Failed to load categories';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    adminService
      .listCategories()
      .then((items) => {
        if (active) setCategories(items);
      })
      .catch((err: unknown) => {
        const msg =
          (err as { response?: { data?: { message?: string } } })?.response?.data
            ?.message || 'Failed to load categories';
        if (active) setError(msg);
        toast.error(msg);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await adminService.createCategory({
        name,
        gender,
        description,
        isActive: true,
      });
      toast.success('Category created');
      setName('');
      setDescription('');
      await load();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Failed to create category';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (c: ICategory) => {
    try {
      const updated = await adminService.updateCategory(c._id, {
        isActive: !c.isActive,
      });
      setCategories((prev) => prev.map((item) => (item._id === c._id ? updated : item)));
      toast.success(updated.isActive ? 'Category activated' : 'Category deactivated');
    } catch {
      toast.error('Failed to update category status');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      await adminService.deleteCategory(id);
      toast.success('Category deleted');
      await load();
    } catch {
      toast.error('Failed to delete category');
    }
  };

  return (
    <>
      <Helmet>
        <title>Categories — Admin | IRAYA</title>
      </Helmet>
      <div className="space-y-8 max-w-4xl">
        <h1 className="text-3xl font-light" style={{ fontFamily: 'var(--font-serif)' }}>
          Categories
        </h1>

        <form onSubmit={handleCreate} className="bg-white border border-[#DEDAD2] p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              label="Category Name"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Shirts, Dresses"
            />
            <div>
              <label className="block text-xs font-medium tracking-wider uppercase text-[#77736D] mb-1.5">
                Gender
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as 'all' | 'women' | 'men' | 'unisex')}
                className="w-full px-4 py-3 bg-white border border-[#DEDAD2] text-sm"
              >
                <option value="all">All</option>
                <option value="women">Women</option>
                <option value="men">Men</option>
                <option value="unisex">Unisex</option>
              </select>
            </div>
            <Input
              label="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <Button type="submit" isLoading={submitting}>
            Add Category
          </Button>
        </form>

        {error && (
          <div className="p-4 bg-white border border-[#C0392B] text-sm text-[#C0392B] flex items-center justify-between">
            <span>{error}</span>
            <button type="button" onClick={load} className="underline text-xs uppercase">
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="py-12 flex justify-center">
            <LoadingSpinner size="md" />
          </div>
        ) : (
          <div className="bg-white border border-[#DEDAD2] divide-y divide-[#EEEAE3]">
            {categories.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#77736D]">
                No categories created yet. Add your first category above so it appears in the Add Product form.
              </div>
            ) : (
              categories.map((c) => (
                <div key={c._id} className="p-4 flex items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-sm">{c.name}</p>
                      <Badge variant={c.isActive !== false ? 'success' : 'outline'}>
                        {c.isActive !== false ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                    <p className="text-xs text-[#77736D] mt-0.5">
                      /{c.slug} · {c.gender}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(c)}
                      className="text-xs uppercase tracking-wider text-[#77736D] underline hover:text-[#252525]"
                    >
                      {c.isActive !== false ? 'Deactivate' : 'Activate'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(c._id)}
                      className="text-[#77736D] hover:text-[#C0392B]"
                      aria-label="Delete category"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </>
  );
};

export default AdminCategoriesPage;
