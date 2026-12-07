import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { SlidersHorizontal, X } from 'lucide-react';
import { storeService } from '@/services/storeService';
import type { ICategory, ICollection, IProduct } from '@/types';
import { ProductCard } from '@/components/product/ProductCard';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { SIZES, SORT_OPTIONS } from '@/constants';

interface ShopPageProps {
  defaultGender?: 'women' | 'men';
  defaultCategorySlug?: string;
  pageTitle?: string;
  isSearchPage?: boolean;
  isCollectionsPage?: boolean;
}

const ShopPage: React.FC<ShopPageProps> = ({
  defaultGender,
  defaultCategorySlug,
  pageTitle = 'All Products',
  isSearchPage = false,
  isCollectionsPage = false,
}) => {
  const { slug: routeSlug } = useParams<{ slug?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState<IProduct[]>([]);
  const [categories, setCategories] = useState<ICategory[]>([]);
  const [collections, setCollections] = useState<ICollection[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [searchText, setSearchText] = useState(searchParams.get('q') || '');
  const selectedCategory =
    searchParams.get('category') || defaultCategorySlug || '';
  const selectedCollection =
    (isCollectionsPage ? routeSlug : undefined) ||
    searchParams.get('collection') ||
    '';
  const selectedGender = searchParams.get('gender') || defaultGender || '';
  const selectedSize = searchParams.get('size') || '';
  const selectedSort =
    (searchParams.get('sort') as 'newest' | 'price_asc' | 'price_desc') ||
    'newest';
  const page = Math.max(1, Number(searchParams.get('page')) || 1);

  useEffect(() => {
    Promise.all([
      storeService.getCategories().catch(() => []),
      storeService.getCollections().catch(() => []),
    ]).then(([cats, cols]) => {
      setCategories(cats);
      setCollections(cols);
    });
  }, []);

  useEffect(() => {
    let active = true;
    const loadProducts = async () => {
      setLoading(true);
      try {
        const res = await storeService.getProducts({
          gender: selectedGender || undefined,
          category: selectedCategory || undefined,
          collection: selectedCollection || undefined,
          sizes: selectedSize ? [selectedSize] : undefined,
          search: searchParams.get('q') || undefined,
          sort: selectedSort,
          page,
          limit: 20,
        });
        if (!active) return;
        setProducts(res.items);
        setTotal(res.pagination.total);
        setTotalPages(Math.max(1, res.pagination.totalPages));
      } catch {
        if (active) setProducts([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadProducts();
    return () => {
      active = false;
    };
  }, [
    selectedGender,
    selectedCategory,
    selectedCollection,
    selectedSize,
    selectedSort,
    page,
    searchParams,
  ]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    next.set('page', '1');
    setSearchParams(next);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateParam('q', searchText.trim());
  };

  const clearFilters = () => {
    setSearchText('');
    setSearchParams({});
  };

  const FilterPanel = (
    <div className="space-y-8">
      <div>
        <h3 className="text-xs tracking-widest uppercase text-[#77736D] mb-3 font-sans">
          Category
        </h3>
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => updateParam('category', '')}
            className={`text-left text-sm ${
              !selectedCategory ? 'text-[#A88B70] font-medium' : 'text-[#252525]'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              type="button"
              onClick={() => updateParam('category', cat.slug)}
              className={`text-left text-sm ${
                selectedCategory === cat.slug
                  ? 'text-[#A88B70] font-medium'
                  : 'text-[#252525] hover:text-[#A88B70]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {collections.length > 0 && (
        <div>
          <h3 className="text-xs tracking-widest uppercase text-[#77736D] mb-3 font-sans">
            Collections
          </h3>
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => updateParam('collection', '')}
              className={`text-left text-sm ${
                !selectedCollection ? 'text-[#A88B70] font-medium' : 'text-[#252525]'
              }`}
            >
              All Collections
            </button>
            {collections.map((col) => (
              <button
                key={col._id}
                type="button"
                onClick={() => updateParam('collection', col.slug)}
                className={`text-left text-sm ${
                  selectedCollection === col.slug
                    ? 'text-[#A88B70] font-medium'
                    : 'text-[#252525] hover:text-[#A88B70]'
                }`}
              >
                {col.name}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <h3 className="text-xs tracking-widest uppercase text-[#77736D] mb-3 font-sans">
          Size
        </h3>
        <div className="flex flex-wrap gap-2">
          {SIZES.CLOTHING.map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => updateParam('size', selectedSize === sz ? '' : sz)}
              className={`px-3 py-1.5 text-xs border transition-colors ${
                selectedSize === sz
                  ? 'bg-[#242321] text-[#F7F5F0] border-[#242321]'
                  : 'bg-white text-[#252525] border-[#DEDAD2] hover:border-[#242321]'
              }`}
            >
              {sz}
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={clearFilters}
        className="text-xs tracking-widest uppercase text-[#77736D] underline hover:text-[#252525]"
      >
        Reset Filters
      </button>
    </div>
  );

  return (
    <>
      <Helmet>
        <title>{pageTitle} — IRAYA</title>
      </Helmet>

      <div className="container-iraya py-10 md:py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#DEDAD2]">
          <div>
            <p className="text-[11px] tracking-[0.25em] uppercase text-[#77736D] mb-2">
              IRAYA Catalogue
            </p>
            <h1
              className="text-3xl md:text-5xl font-light text-[#252525]"
              style={{ fontFamily: 'var(--font-serif)' }}
            >
              {pageTitle}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <form onSubmit={handleSearchSubmit} className="flex flex-1 sm:flex-initial min-w-0">
              <input
                type="search"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder={isSearchPage ? 'Search IRAYA...' : 'Search pieces...'}
                className="min-w-0 flex-1 sm:w-48 px-3 py-2 bg-white border border-[#DEDAD2] text-sm text-[#252525] focus:outline-none focus:border-[#A88B70]"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-[#242321] text-[#F7F5F0] text-xs tracking-widest uppercase shrink-0"
              >
                Go
              </button>
            </form>

            <select
              aria-label="Sort products"
              value={selectedSort}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="px-3 py-2 bg-white border border-[#DEDAD2] text-xs uppercase tracking-wider text-[#252525]"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden inline-flex items-center gap-2 px-3 py-2 border border-[#DEDAD2] bg-white text-xs uppercase tracking-wider"
            >
              <SlidersHorizontal size={14} /> Filters
            </button>
          </div>
        </div>

        <div className="flex gap-10 pt-8">
          <aside className="hidden lg:block w-56 shrink-0">{FilterPanel}</aside>

          <div className="flex-1 min-w-0">
            <p className="text-xs text-[#77736D] mb-6">
              Showing {products.length} of {total} items
            </p>

            {loading ? (
              <div className="py-20 flex justify-center">
                <LoadingSpinner size="lg" />
              </div>
            ) : products.length === 0 ? (
              <div className="py-20 bg-white border border-[#DEDAD2] text-center px-6">
                <p className="text-sm text-[#77736D] mb-4">
                  No matching products found.
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="px-6 py-3 bg-[#242321] text-[#F7F5F0] text-xs tracking-widest uppercase"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-10 md:gap-x-6">
                  {products.map((product) => (
                    <ProductCard key={product._id} product={product} />
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-12">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => {
                          const next = new URLSearchParams(searchParams);
                          next.set('page', String(p));
                          setSearchParams(next);
                        }}
                        className={`w-9 h-9 text-xs border ${
                          p === page
                            ? 'bg-[#242321] text-[#F7F5F0] border-[#242321]'
                            : 'bg-white text-[#252525] border-[#DEDAD2]'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-[350] lg:hidden">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="absolute right-0 top-0 h-full w-80 max-w-full bg-[#F7F5F0] p-6 overflow-y-auto">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#DEDAD2]">
              <span className="text-xs tracking-widest uppercase font-medium">
                Filters
              </span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
              >
                <X size={20} />
              </button>
            </div>
            {FilterPanel}
          </div>
        </div>
      )}
    </>
  );
};

export default ShopPage;
