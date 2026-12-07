import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Heart, Ruler, ZoomIn } from 'lucide-react';
import toast from 'react-hot-toast';
import { storeService } from '@/services/storeService';
import type { ICategory, IProduct, IProductVariant } from '@/types';
import { calcDiscount, formatPrice } from '@/utils';
import { ROUTES } from '@/constants';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { ProductCard } from '@/components/product/ProductCard';
import { SafeImage } from '@/components/common/MediaElements';
import { useAppDispatch } from '@/hooks/useAppDispatch';
import { useAppSelector } from '@/hooks/useAppSelector';
import { addToCart } from '@/store/slices/cartSlice';
import { selectIsWishlisted, toggleWishlistItem } from '@/store/slices/wishlistSlice';

const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const [product, setProduct] = useState<IProduct | null>(null);
  const [related, setRelated] = useState<IProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [activeImage, setActiveImage] = useState('');
  const [zoomed, setZoomed] = useState(false);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  const isWishlisted = useAppSelector(selectIsWishlisted(product?._id || ''));

  useEffect(() => {
    if (!slug) return;
    let active = true;
    const loadProduct = async () => {
      setLoading(true);
      setNotFound(false);
      try {
        const prod = await storeService.getProductBySlug(slug);
        if (!active) return;
        setProduct(prod);
        const firstImg = prod.mainImage?.url || prod.images?.[0]?.url || '';
        setActiveImage(firstImg);

        const firstAvailable = prod.variants.find((v) => v.stock - v.reserved > 0) || prod.variants[0];
        if (firstAvailable) {
          setSelectedColor(firstAvailable.color);
          setSelectedSize(firstAvailable.size);
        }

        storeService
          .getRelatedProducts(prod._id)
          .then((items) => {
            if (active) setRelated(items);
          })
          .catch(() => {});
      } catch {
        if (active) setNotFound(true);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadProduct();
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (notFound || !product) {
    return (
      <div className="min-h-[65vh] flex flex-col items-center justify-center text-center px-4">
        <h1 className="text-3xl font-light mb-3" style={{ fontFamily: 'var(--font-serif)' }}>
          Product Unavailable
        </h1>
        <p className="text-sm text-[#77736D] mb-6">
          This piece may have been unpublished or moved.
        </p>
        <Link
          to={ROUTES.SHOP}
          className="px-8 py-3.5 bg-[#242321] text-[#F7F5F0] text-xs tracking-widest uppercase"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  const gallery = Array.from(
    new Map(
      [
        ...(product.mainImage?.url ? [{ url: product.mainImage.url, alt: product.name }] : []),
        ...(product.images || []).map((img) => ({ url: img.url, alt: img.alt || product.name })),
      ].map((i) => [i.url, i])
    ).values()
  );

  const colors = Array.from(new Set(product.variants.map((v) => v.color)));
  const sizesForColor = product.variants.filter((v) =>
    selectedColor ? v.color === selectedColor : true
  );
  const activeVariant: IProductVariant | undefined = product.variants.find(
    (v) => v.color === selectedColor && v.size === selectedSize
  );
  const availableStock = activeVariant
    ? Math.max(0, activeVariant.stock - activeVariant.reserved)
    : 0;

  const discount = product.originalPrice
    ? calcDiscount(product.originalPrice, product.price)
    : 0;

  const categoryObj =
    typeof product.category === 'object' ? (product.category as ICategory) : null;

  const handleAddToCart = (redirectCheckout = false) => {
    if (!activeVariant || availableStock <= 0) {
      toast.error('Please select an in-stock size and colour');
      return;
    }
    if (quantity > availableStock) {
      toast.error(`Only ${availableStock} available in stock`);
      return;
    }
    dispatch(
      addToCart({
        product: product._id,
        variantSku: activeVariant.sku,
        size: activeVariant.size,
        color: activeVariant.color,
        quantity,
        price: product.price,
        productName: product.name,
        productImage: activeImage,
      })
    );
    toast.success('Added to shopping bag');
    if (redirectCheckout) navigate(ROUTES.CHECKOUT);
  };

  return (
    <>
      <Helmet>
        <title>{product.seo?.title || `${product.name} — IRAYA`}</title>
        <meta
          name="description"
          content={product.seo?.description || product.shortDescription || product.description}
        />
      </Helmet>

      <div className="container-iraya pt-4 pb-10 md:pt-6 md:pb-14">
        <nav
          aria-label="Breadcrumb"
          className="text-xs text-[#77736D] mb-4 flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0"
        >
          <Link to={ROUTES.HOME} className="hover:text-[#252525]">
            Home
          </Link>
          <span>/</span>
          <Link to={ROUTES.SHOP} className="hover:text-[#252525]">
            Shop
          </Link>
          {categoryObj && (
            <>
              <span>/</span>
              <span>{categoryObj.name}</span>
            </>
          )}
          <span>/</span>
          <span className="text-[#252525] truncate">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-10 lg:gap-14 items-start">
          {/* Gallery */}
          <div className="lg:col-span-7 min-w-0 min-h-0 w-full flex flex-col-reverse md:flex-row gap-4">
            {gallery.length > 1 && (
              <div className="flex md:flex-col gap-3 overflow-x-auto md:overflow-y-auto md:max-h-[clamp(320px,calc(100svh-9.5rem),78vh)] md:w-20 shrink-0 pb-1 md:pb-0">
                {gallery.map((img) => (
                  <button
                    key={img.url}
                    type="button"
                    onClick={() => setActiveImage(img.url)}
                    aria-label={`View image ${img.alt}`}
                    className={`aspect-[4/5] w-16 sm:w-20 md:w-full shrink-0 bg-[#EEEAE3] overflow-hidden border ${
                      activeImage === img.url ? 'border-[#242321]' : 'border-transparent'
                    }`}
                  >
                    <SafeImage src={img.url} alt={img.alt} cloudinaryWidth={300} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            <div className="relative w-full min-w-0 min-h-0 flex-1 aspect-[4/5] max-h-[clamp(320px,calc(100svh-9.5rem),78vh)] bg-[#EEEAE3] overflow-hidden flex items-center justify-center">
              <SafeImage
                src={activeImage}
                alt={product.name}
                cloudinaryWidth={1200}
                loading="eager"
                onClick={() => setZoomed((z) => !z)}
                className={`w-full h-full object-contain cursor-zoom-in transition-transform duration-300 ${
                  zoomed ? 'scale-125 cursor-zoom-out' : ''
                }`}
              />
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                aria-label="Toggle image zoom"
                className="absolute bottom-4 right-4 p-2.5 bg-[#F7F5F0]/90 text-[#252525]"
              >
                <ZoomIn size={16} />
              </button>
            </div>
          </div>

          {/* Info Panel */}
          <div className="lg:col-span-5 min-w-0 min-h-0 w-full flex flex-col">
            <p className="text-[11px] tracking-[0.22em] uppercase text-[#77736D] mb-2">
              {product.gender} {categoryObj ? `· ${categoryObj.name}` : ''}
            </p>
            <h1
              className="text-3xl md:text-4xl font-light text-[#252525] mb-4"
              style={{ fontFamily: 'var(--font-serif)' }}
            >
              {product.name}
            </h1>

            <div className="flex items-center gap-3 mb-6">
              <span className="text-xl font-medium text-[#252525]">
                {formatPrice(product.price)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <>
                  <span className="text-sm text-[#77736D] line-through">
                    {formatPrice(product.originalPrice)}
                  </span>
                  <span className="text-xs px-2 py-0.5 bg-[#242321] text-[#F7F5F0] uppercase tracking-wider">
                    Save {discount}%
                  </span>
                </>
              )}
            </div>

            {product.shortDescription && (
              <p className="text-sm text-[#77736D] leading-relaxed mb-6">
                {product.shortDescription}
              </p>
            )}

            {/* Colour Selector */}
            {colors.length > 0 && (
              <div className="mb-6">
                <p className="text-xs tracking-widest uppercase text-[#77736D] mb-2.5">
                  Colour: <span className="text-[#252525]">{selectedColor}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {colors.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => {
                        setSelectedColor(c);
                        const match = product.variants.find(
                          (v) => v.color === c && v.stock - v.reserved > 0
                        );
                        if (match) setSelectedSize(match.size);
                      }}
                      className={`px-4 py-2 text-xs border transition-colors ${
                        selectedColor === c
                          ? 'bg-[#242321] text-[#F7F5F0] border-[#242321]'
                          : 'bg-white text-[#252525] border-[#DEDAD2]'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Size Selector */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2.5">
                <p className="text-xs tracking-widest uppercase text-[#77736D]">
                  Size: <span className="text-[#252525]">{selectedSize}</span>
                </p>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="inline-flex items-center gap-1.5 text-xs text-[#77736D] underline hover:text-[#252525]"
                >
                  <Ruler size={13} /> Size Guide
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {sizesForColor.map((v) => {
                  const avail = v.stock - v.reserved;
                  return (
                    <button
                      key={v.sku}
                      type="button"
                      disabled={avail <= 0}
                      onClick={() => setSelectedSize(v.size)}
                      className={`min-w-[48px] px-3.5 py-2.5 text-xs border transition-colors disabled:opacity-40 disabled:line-through ${
                        selectedSize === v.size
                          ? 'bg-[#242321] text-[#F7F5F0] border-[#242321]'
                          : 'bg-white text-[#252525] border-[#DEDAD2] hover:border-[#242321]'
                      }`}
                    >
                      {v.size}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-xs text-[#77736D]">
                {availableStock > 0
                  ? `${availableStock} in stock · SKU: ${activeVariant?.sku}`
                  : 'Currently out of stock'}
              </p>
            </div>

            {/* Quantity & Actions */}
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 mb-4">
              <div className="flex items-center border border-[#DEDAD2] bg-white shrink-0">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3.5 py-3 text-sm"
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="px-4 text-sm">{quantity}</span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(Math.max(1, availableStock), q + 1))
                  }
                  className="px-3.5 py-3 text-sm"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <Button
                size="lg"
                className="flex-1 min-w-[150px]"
                disabled={availableStock <= 0}
                onClick={() => handleAddToCart(false)}
              >
                {availableStock > 0 ? 'Add to Bag' : 'Out of Stock'}
              </Button>

              <button
                type="button"
                onClick={() => dispatch(toggleWishlistItem(product._id))}
                aria-label="Toggle wishlist"
                className="p-3.5 border border-[#DEDAD2] bg-white hover:border-[#242321]"
              >
                <Heart
                  size={18}
                  className={isWishlisted ? 'fill-[#A88B70] text-[#A88B70]' : ''}
                />
              </button>
            </div>

            <Button
              variant="outline"
              fullWidth
              size="lg"
              disabled={availableStock <= 0}
              onClick={() => handleAddToCart(true)}
            >
              Buy Now
            </Button>

            {/* Details */}
            <div className="mt-10 pt-8 border-t border-[#DEDAD2] space-y-5 text-sm text-[#77736D]">
              {product.description && (
                <div>
                  <h3 className="text-xs tracking-widest uppercase text-[#252525] mb-2 font-sans">
                    Description
                  </h3>
                  <p className="leading-relaxed whitespace-pre-line">{product.description}</p>
                </div>
              )}
              {product.material && (
                <div>
                  <h3 className="text-xs tracking-widest uppercase text-[#252525] mb-1 font-sans">
                    Material
                  </h3>
                  <p>{product.material}</p>
                </div>
              )}
              {product.careInstructions && (
                <div>
                  <h3 className="text-xs tracking-widest uppercase text-[#252525] mb-1 font-sans">
                    Care
                  </h3>
                  <p>{product.careInstructions}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-20 pt-14 border-t border-[#DEDAD2]">
            <h2
              className="text-2xl md:text-3xl font-light text-[#252525] mb-8"
              style={{ fontFamily: 'var(--font-serif)' }}
            >
              You May Also Like
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {related.map((item) => (
                <ProductCard key={item._id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>

      <Modal
        isOpen={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        title="IRAYA Size Guide (Inches)"
      >
        <table className="w-full text-xs text-left border-collapse">
          <thead>
            <tr className="border-b border-[#DEDAD2] text-[#77736D] uppercase">
              <th className="py-2">Size</th>
              <th className="py-2">Chest</th>
              <th className="py-2">Waist</th>
              <th className="py-2">Hip</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EEEAE3]">
            {[
              ['XS', '34', '27', '36'],
              ['S', '36', '29', '38'],
              ['M', '38', '31', '40'],
              ['L', '40', '33', '42'],
              ['XL', '42', '35', '44'],
            ].map(([s, c, w, h]) => (
              <tr key={s}>
                <td className="py-2.5 font-medium">{s}</td>
                <td className="py-2.5">{c}</td>
                <td className="py-2.5">{w}</td>
                <td className="py-2.5">{h}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Modal>
    </>
  );
};

export default ProductDetailPage;
