import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { Trash2 } from 'lucide-react';
import { adminService } from '@/services/adminService';
import type { ICollection } from '@/types';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

const AdminCollectionsPage: React.FC = () => {
  const [collections, setCollections] = useState<ICollection[]>([]);
  const [name, setName] = useState('');
  const [gender, setGender] = useState<'all' | 'women' | 'men' | 'unisex'>('all');
  const [description, setDescription] = useState('');

  const load = () => {
    adminService.listCollections().then(setCollections).catch(() => {});
  };
  useEffect(load, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminService.createCollection({ name, gender, description });
      toast.success('Collection created');
      setName('');
      setDescription('');
      load();
    } catch {
      toast.error('Failed to create collection');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this collection?')) return;
    await adminService.deleteCollection(id);
    toast.success('Collection deleted');
    load();
  };

  return (
    <>
      <Helmet>
        <title>Collections — Admin | IRAYA</title>
      </Helmet>
      <div className="space-y-8 max-w-4xl">
        <h1 className="text-3xl font-light" style={{ fontFamily: 'var(--font-serif)' }}>
          Collections
        </h1>

        <form onSubmit={handleCreate} className="bg-white border border-[#DEDAD2] p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input label="Collection Name" required value={name} onChange={(e) => setName(e.target.value)} />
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
          <Button type="submit">Add Collection</Button>
        </form>

        <div className="bg-white border border-[#DEDAD2] divide-y divide-[#EEEAE3]">
          {collections.map((c) => (
            <div key={c._id} className="p-4 flex items-center justify-between">
              <div>
                <p className="font-medium text-sm">{c.name}</p>
                <p className="text-xs text-[#77736D]">
                  /{c.slug} · {c.gender}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(c._id)}
                className="text-[#77736D] hover:text-[#C0392B]"
                aria-label="Delete collection"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default AdminCollectionsPage;
