import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { ArrowLeft, ArrowRight, Plus, RefreshCw, Star, Trash2, Upload } from 'lucide-react';
import { adminService } from '@/services/adminService';
import type { ICategory, ICollection, IMediaAsset } from '@/types';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { SafeImage } from '@/components/common/MediaElements';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

interface VariantForm {
  size: string;
  color: string;
  colorHex: string;
  sku: string;
  stock: number;
  lowStockThreshold: number;
}

interface ImageForm {
  url: string;
  publicId: string;
  alt?: string;
  order: number;
}

const AdminProductFormPage: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [categories, setCategories] = useState<ICategory[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState<string | null>(null);
  const [collections, setCollections] = useState<ICollection[]>([]);

  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [gender, setGender] = useState<'women' | 'men' | 'unisex'>('women');
  const [category, setCategory] = useState('');
  const [selectedCollections, setSelectedCollections] = useState<string[]>([]);
  const [price, setPrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [description, setDescription] = useState('');
  const [material, setMaterial] = useState('');
  const [careInstructions, setCareInstructions] = useState('');
  const [tags, setTags] = useState('');
  const [isPublished, setIsPublished] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');

  const [images, setImages] = useState<ImageForm[]>([]);
  const [mainImageUrl, setMainImageUrl] = useState('');
  const [manualImageUrl, setManualImageUrl] = useState('');
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [libraryAssets, setLibraryAssets] = useState<IMediaAsset[]>([]);

  const [variants, setVariants] = useState<VariantForm[]>([
    { size: 'M', color: 'Ivory', colorHex: '#F7F5F0', sku: 'IRAYA-001-M-IVR', stock: 10, lowStockThreshold: 5 },
  ]);

  const loadCatalogMeta = useCallback(async () => {
    setCategoriesLoading(true);
    setCategoriesError(null);
    try {
      const [cats, cols] = await Promise.all([
        adminService.listCategories(),
        adminService.listCollections().catch(() => [] as ICollection[]),
      ]);
      setCategories(cats);
      setCollections(cols);
      const activeCats = cats.filter((c) => c.isActive !== false);
      if (!isEdit && activeCats.length > 0) {
        setCategory((prev) => prev || activeCats[0]._id);
      }
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Failed to load categories from server.';
      setCategoriesError(msg);
      toast.error(msg);
    } finally {
      setCategoriesLoading(false);
    }
  }, [isEdit]);

  useEffect(() => {
    let active = true;
    Promise.all([
      adminService.listCategories(),
      adminService.listCollections().catch(() => [] as ICollection[]),
    ])
      .then(([cats, cols]) => {
        if (!active) return;
        setCategories(cats);
        setCollections(cols);
        const activeCats = cats.filter((c) => c.isActive !== false);
        if (!isEdit && activeCats.length > 0) {
          setCategory((prev) => prev || activeCats[0]._id);
        }
      })
      .catch((err: unknown) => {
        if (!active) return;
        const msg =
          (err as { response?: { data?: { message?: string } } })?.response?.data
            ?.message || 'Failed to load categories from server.';
        setCategoriesError(msg);
        toast.error(msg);
      })
      .finally(() => {
        if (active) setCategoriesLoading(false);
      });

    if (isEdit && id) {
      adminService
        .getProduct(id)
        .then((p) => {
          setName(p.name);
          setSku(p.sku);
          setGender(p.gender);
          setCategory(typeof p.category === 'object' ? p.category._id : p.category);
          setSelectedCollections(
            (p.collections || []).map((c) => (typeof c === 'object' ? c._id : c))
          );
          setPrice(String(p.price));
          setOriginalPrice(p.originalPrice ? String(p.originalPrice) : '');
          setShortDescription(p.shortDescription || '');
          setDescription(p.description || '');
          setMaterial(p.material || '');
          setCareInstructions(p.careInstructions || '');
          setTags((p.tags || []).join(', '));
          setIsPublished(p.isPublished);
          setIsFeatured(p.isFeatured);
          setSeoTitle(p.seo?.title || '');
          setSeoDescription(p.seo?.description || '');
          setImages(
            (p.images || []).map((img, i) => ({
              url: img.url,
              publicId: img.publicId,
              alt: img.alt,
              order: i,
            }))
          );
          setMainImageUrl(p.mainImage?.url || p.images?.[0]?.url || '');
          if (p.variants?.length) {
            setVariants(
              p.variants.map((v) => ({
                size: v.size,
                color: v.color,
                colorHex: v.colorHex || '#252525',
                sku: v.sku,
                stock: v.stock,
                lowStockThreshold: v.lowStockThreshold ?? 5,
              }))
            );
          }
        })
        .catch(() => toast.error('Failed to load product'))
        .finally(() => setLoading(false));
    }
    return () => {
      active = false;
    };
  }, [id, isEdit]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    setUploadProgress(0);
    try {
      const uploaded = await adminService.uploadProductImages(files, setUploadProgress);
      const next = [
        ...images,
        ...uploaded.map((u, idx) => ({
          url: u.url,
          publicId: u.publicId,
          alt: name || 'IRAYA product',
          order: images.length + idx,
        })),
      ];
      setImages(next);
      if (!mainImageUrl && next.length > 0) setMainImageUrl(next[0].url);
      toast.success(`${uploaded.length} image(s) uploaded to Cloudinary`);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Image upload failed. Please retry.';
      toast.error(msg);
    } finally {
      setUploading(false);
      setUploadProgress(null);
      e.target.value = '';
    }
  };

  const handleReplaceImage = async (idx: number, file?: File) => {
    if (!file) return;
    setUploading(true);
    setUploadProgress(0);
    try {
      const uploaded = await adminService.uploadProductImages([file], setUploadProgress);
      if (uploaded[0]) {
        const wasMain = images[idx]?.url === mainImageUrl;
        setImages((prev) =>
          prev.map((img, i) =>
            i === idx
              ? { ...img, url: uploaded[0].url, publicId: uploaded[0].publicId }
              : img
          )
        );
        if (wasMain) setMainImageUrl(uploaded[0].url);
        toast.success('Image replaced');
      }
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Replace failed';
      toast.error(msg);
    } finally {
      setUploading(false);
      setUploadProgress(null);
    }
  };

  const moveImage = (idx: number, direction: -1 | 1) => {
    const target = idx + direction;
    if (target < 0 || target >= images.length) return;
    const copy = [...images];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    setImages(copy.map((img, i) => ({ ...img, order: i })));
  };

  const openLibraryModal = async () => {
    setLibraryOpen(true);
    try {
      const items = await adminService.listMedia('image');
      setLibraryAssets(items);
    } catch {
      toast.error('Failed to load Media Library');
    }
  };

  const handleAddManualUrl = () => {
    if (!manualImageUrl.trim()) return;
    const next = [
      ...images,
      { url: manualImageUrl.trim(), publicId: '', alt: name, order: images.length },
    ];
    setImages(next);
    if (!mainImageUrl) setMainImageUrl(manualImageUrl.trim());
    setManualImageUrl('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!category) {
      toast.error('Please create and select a category first');
      return;
    }
    setSaving(true);
    try {
      const mainImgObj =
        images.find((i) => i.url === mainImageUrl) || images[0] || { url: '', publicId: '' };

      const payload = {
        name,
        sku,
        gender,
        category,
        collections: selectedCollections,
        price: Number(price),
        originalPrice: originalPrice ? Number(originalPrice) : undefined,
        shortDescription,
        description,
        material,
        careInstructions,
        tags: tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        isPublished,
        isFeatured,
        images,
        mainImage: { url: mainImgObj.url, publicId: mainImgObj.publicId || '' },
        variants: variants.map((v) => ({
          ...v,
          stock: Number(v.stock),
          lowStockThreshold: Number(v.lowStockThreshold),
          isAvailable: Number(v.stock) > 0,
        })),
        seo: {
          title: seoTitle || undefined,
          description: seoDescription || undefined,
        },
      };

      if (isEdit && id) {
        await adminService.updateProduct(id, payload);
        toast.success('Product updated');
      } else {
        await adminService.createProduct(payload);
        toast.success('Product created');
      }
      navigate('/admin/products');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Save failed';
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 flex justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>{isEdit ? 'Edit Product' : 'New Product'} — Admin | IRAYA</title>
      </Helmet>

      <form onSubmit={handleSubmit} className="max-w-4xl space-y-8">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-light" style={{ fontFamily: 'var(--font-serif)' }}>
            {isEdit ? 'Edit Product' : 'Add New Product'}
          </h1>
          <Button type="submit" isLoading={saving} size="lg">
            {isEdit ? 'Save Changes' : 'Create Product'}
          </Button>
        </div>

        {/* Basic Info */}
        <section className="bg-white border border-[#DEDAD2] p-6 space-y-4">
          <h2 className="text-lg font-light" style={{ fontFamily: 'var(--font-serif)' }}>
            Basic Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Product Name" required value={name} onChange={(e) => setName(e.target.value)} />
            <Input label="Base SKU" required value={sku} onChange={(e) => setSku(e.target.value.toUpperCase())} />
            <div>
              <label className="block text-xs font-medium tracking-wider uppercase text-[#77736D] mb-1.5">
                Gender
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as 'women' | 'men' | 'unisex')}
                className="w-full px-4 py-3 bg-white border border-[#DEDAD2] text-sm"
              >
                <option value="women">Women</option>
                <option value="men">Men</option>
                <option value="unisex">Unisex</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="product-category-select"
                className="block text-xs font-medium tracking-wider uppercase text-[#77736D] mb-1.5"
              >
                Category
              </label>
              <select
                id="product-category-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
                disabled={categoriesLoading}
                className="w-full px-4 py-3 bg-white border border-[#DEDAD2] text-sm disabled:opacity-60"
              >
                <option value="">
                  {categoriesLoading
                    ? 'Loading categories...'
                    : categories.filter((c) => c.isActive !== false || c._id === category).length === 0
                      ? 'No categories available'
                      : 'Select category'}
                </option>
                {categories
                  .filter((c) => c.isActive !== false || c._id === category)
                  .map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                      {c.isActive === false ? ' (Inactive)' : ''}
                    </option>
                  ))}
              </select>

              {categoriesError && (
                <div className="mt-2 flex items-center justify-between gap-2 text-xs text-[#C0392B]">
                  <span>{categoriesError}</span>
                  <button
                    type="button"
                    onClick={loadCatalogMeta}
                    className="underline font-medium shrink-0"
                  >
                    Retry
                  </button>
                </div>
              )}

              {!categoriesLoading &&
                !categoriesError &&
                categories.filter((c) => c.isActive !== false).length === 0 && (
                  <div className="mt-2 p-3 bg-[#F7F5F0] border border-[#DEDAD2] text-xs text-[#77736D] flex items-center justify-between gap-3">
                    <span>No active categories exist yet. Create one before adding a product.</span>
                    <Link
                      to="/admin/categories"
                      className="text-[#252525] font-medium underline hover:text-[#A88B70] shrink-0"
                    >
                      Go to Categories →
                    </Link>
                  </div>
                )}
            </div>
            <Input
              label="Selling Price (INR)"
              type="number"
              min={0}
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
            <Input
              label="Original Price (INR, Optional)"
              type="number"
              min={0}
              value={originalPrice}
              onChange={(e) => setOriginalPrice(e.target.value)}
            />
          </div>

          {collections.length > 0 && (
            <div>
              <p className="text-xs font-medium tracking-wider uppercase text-[#77736D] mb-2">
                Collections
              </p>
              <div className="flex flex-wrap gap-3">
                {collections.map((col) => {
                  const checked = selectedCollections.includes(col._id);
                  return (
                    <label key={col._id} className="inline-flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setSelectedCollections((prev) =>
                            checked ? prev.filter((x) => x !== col._id) : [...prev, col._id]
                          )
                        }
                      />
                      {col.name}
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          <Input
            label="Short Description"
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
          />
          <div>
            <label className="block text-xs font-medium tracking-wider uppercase text-[#77736D] mb-1.5">
              Full Description
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-3 bg-white border border-[#DEDAD2] text-sm"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Material" value={material} onChange={(e) => setMaterial(e.target.value)} />
            <Input
              label="Care Instructions"
              value={careInstructions}
              onChange={(e) => setCareInstructions(e.target.value)}
            />
          </div>
          <Input
            label="Tags (comma-separated)"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="linen, summer, tailored"
          />
        </section>

        {/* Images */}
        <section className="bg-white border border-[#DEDAD2] p-6 space-y-4">
          <h2 className="text-lg font-light" style={{ fontFamily: 'var(--font-serif)' }}>
            Product Images (Cloudinary)
          </h2>

          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-2 px-5 py-3 bg-[#242321] text-[#F7F5F0] text-xs tracking-widest uppercase cursor-pointer">
              <Upload size={14} />
              {uploading ? 'Uploading...' : 'Upload Images'}
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleFileUpload}
              />
            </label>

            <Button type="button" variant="outline" onClick={openLibraryModal}>
              From Library
            </Button>

            <div className="flex flex-1 min-w-[240px] gap-2">
              <input
                type="url"
                value={manualImageUrl}
                onChange={(e) => setManualImageUrl(e.target.value)}
                placeholder="Or paste image URL..."
                className="flex-1 px-3 py-2.5 border border-[#DEDAD2] text-sm"
              />
              <Button type="button" variant="outline" onClick={handleAddManualUrl}>
                Add URL
              </Button>
            </div>
          </div>

          {uploadProgress !== null && (
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span>Uploading to Cloudinary...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="w-full h-1.5 bg-[#EEEAE3]">
                <div
                  className="h-full bg-[#A88B70] transition-all"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {images.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
              {images.map((img, idx) => {
                const isMain = mainImageUrl === img.url;
                return (
                  <div
                    key={`${img.url}-${idx}`}
                    className={`border p-2 ${isMain ? 'border-[#A88B70]' : 'border-[#DEDAD2]'}`}
                  >
                    <div className="aspect-[4/5] bg-[#EEEAE3] overflow-hidden mb-2">
                      <SafeImage src={img.url} alt={img.alt || name || 'Product'} cloudinaryWidth={500} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex items-center justify-between text-[11px] mb-1.5">
                      <button
                        type="button"
                        onClick={() => setMainImageUrl(img.url)}
                        className={`inline-flex items-center gap-1 ${
                          isMain ? 'text-[#A88B70] font-medium' : 'text-[#77736D]'
                        }`}
                      >
                        <Star size={12} className={isMain ? 'fill-[#A88B70]' : ''} />
                        {isMain ? 'Main' : 'Set Main'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                        className="text-[#77736D] hover:text-[#C0392B]"
                        aria-label="Remove image"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                    <div className="flex items-center justify-between border-t border-[#EEEAE3] pt-1.5 text-[11px] text-[#77736D]">
                      <div className="flex gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveImage(idx, -1)}
                          className="p-0.5 disabled:opacity-30"
                          aria-label="Move image left"
                        >
                          <ArrowLeft size={12} />
                        </button>
                        <button
                          type="button"
                          disabled={idx === images.length - 1}
                          onClick={() => moveImage(idx, 1)}
                          className="p-0.5 disabled:opacity-30"
                          aria-label="Move image right"
                        >
                          <ArrowRight size={12} />
                        </button>
                      </div>
                      <label className="inline-flex items-center gap-1 cursor-pointer hover:text-[#252525]">
                        <RefreshCw size={11} /> Replace
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={(e) => handleReplaceImage(idx, e.target.files?.[0])}
                        />
                      </label>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Variants */}
        <section className="bg-white border border-[#DEDAD2] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-light" style={{ fontFamily: 'var(--font-serif)' }}>
              Variants & Inventory
            </h2>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                setVariants((prev) => [
                  ...prev,
                  {
                    size: 'L',
                    color: 'Black',
                    colorHex: '#242321',
                    sku: `${sku || 'IRAYA'}-${prev.length + 1}`,
                    stock: 10,
                    lowStockThreshold: 5,
                  },
                ])
              }
            >
              <Plus size={14} className="mr-1" /> Add Variant
            </Button>
          </div>

          <div className="space-y-3">
            {variants.map((v, idx) => (
              <div
                key={idx}
                className="grid grid-cols-2 md:grid-cols-6 gap-3 p-3 bg-[#F7F5F0] border border-[#EEEAE3] items-end"
              >
                <Input
                  label="Size"
                  value={v.size}
                  onChange={(e) =>
                    setVariants((prev) =>
                      prev.map((row, i) => (i === idx ? { ...row, size: e.target.value } : row))
                    )
                  }
                />
                <Input
                  label="Colour"
                  value={v.color}
                  onChange={(e) =>
                    setVariants((prev) =>
                      prev.map((row, i) => (i === idx ? { ...row, color: e.target.value } : row))
                    )
                  }
                />
                <Input
                  label="Hex"
                  value={v.colorHex}
                  onChange={(e) =>
                    setVariants((prev) =>
                      prev.map((row, i) =>
                        i === idx ? { ...row, colorHex: e.target.value } : row
                      )
                    )
                  }
                />
                <Input
                  label="Variant SKU"
                  value={v.sku}
                  onChange={(e) =>
                    setVariants((prev) =>
                      prev.map((row, i) =>
                        i === idx ? { ...row, sku: e.target.value.toUpperCase() } : row
                      )
                    )
                  }
                />
                <Input
                  label="Stock"
                  type="number"
                  min={0}
                  value={String(v.stock)}
                  onChange={(e) =>
                    setVariants((prev) =>
                      prev.map((row, i) =>
                        i === idx ? { ...row, stock: Number(e.target.value) } : row
                      )
                    )
                  }
                />
                <button
                  type="button"
                  disabled={variants.length === 1}
                  onClick={() => setVariants((prev) => prev.filter((_, i) => i !== idx))}
                  className="py-3 text-xs uppercase tracking-wider text-[#C0392B] disabled:opacity-30"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Visibility & SEO */}
        <section className="bg-white border border-[#DEDAD2] p-6 space-y-4">
          <h2 className="text-lg font-light" style={{ fontFamily: 'var(--font-serif)' }}>
            Visibility & SEO
          </h2>
          <div className="flex flex-wrap gap-6">
            <label className="inline-flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
              />
              Publish on Storefront
            </label>
            <label className="inline-flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
              />
              Feature on Homepage (max 10 shown)
            </label>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="SEO Title" value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} />
            <Input
              label="SEO Description"
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
            />
          </div>
        </section>
      </form>

      <Modal
        isOpen={libraryOpen}
        onClose={() => setLibraryOpen(false)}
        title="Select Image from Media Library"
      >
        {libraryAssets.length === 0 ? (
          <p className="text-sm text-[#77736D]">No uploaded images in Media Library yet.</p>
        ) : (
          <div className="grid grid-cols-3 gap-3 max-h-96 overflow-y-auto">
            {libraryAssets.map((asset) => (
              <button
                key={asset._id}
                type="button"
                onClick={() => {
                  const next = [
                    ...images,
                    { url: asset.url, publicId: asset.publicId, alt: name, order: images.length },
                  ];
                  setImages(next);
                  if (!mainImageUrl) setMainImageUrl(asset.url);
                  setLibraryOpen(false);
                }}
                className="aspect-[4/5] bg-[#EEEAE3] border border-[#DEDAD2] hover:border-[#A88B70] overflow-hidden"
              >
                <SafeImage src={asset.url} alt={asset.originalFilename || 'Asset'} cloudinaryWidth={400} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </Modal>
    </>
  );
};

export default AdminProductFormPage;
