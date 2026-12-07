import React from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import toast from 'react-hot-toast';
import type { IProduct } from '@/types';
import { calcDiscount, formatPrice } from '@/utils';
import { ROUTES } from '@/constants';
import { useAppDispatch } from '@/hooks/useAppDispatch';
import { useAppSelector } from '@/hooks/useAppSelector';
import { selectIsWishlisted, toggleWishlistItem } from '@/store/slices/wishlistSlice';
import { storeService } from '@/services/storeService';
import { SafeImage } from '@/components/common/MediaElements';

interface ProductCardProps {
  product: IProduct;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const dispatch = useAppDispatch();
  const isWishlisted = useAppSelector(selectIsWishlisted(product._id));
  const { isAuthenticated } = useAppSelector((state) => state.auth);

  const imageUrl =
    product.mainImage?.url || product.images?.[0]?.url || '';
  const discount =
    product.discountPercentage ||
    (product.originalPrice ? calcDiscount(product.originalPrice, product.price) : 0);

  const totalAvailable = product.variants?.reduce(
    (sum, v) => sum + Math.max(0, v.stock - v.reserved),
    0
  );
  const isOutOfStock = product.variants?.length > 0 && totalAvailable <= 0;

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(toggleWishlistItem(product._id));
    if (isAuthenticated) {
      try {
        await storeService.toggleWishlist(product._id);
      } catch {
        // revert silently on network failure
        dispatch(toggleWishlistItem(product._id));
        toast.error('Could not update wishlist');
      }
    }
  };

  const uniqueColors = Array.from(
    new Map(
      (product.variants || []).map((v) => [
        v.color,
        { color: v.color, hex: v.colorHex },
      ])
    ).values()
  );

  return (
    <article className="group flex flex-col">
      <Link
        to={ROUTES.PRODUCT(product.slug)}
        className="relative block aspect-[4/5] bg-[#EEEAE3] overflow-hidden mb-3"
      >
        <SafeImage
          src={imageUrl}
          alt={product.name}
          cloudinaryWidth={700}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />

        {discount > 0 && (
          <span className="absolute top-3 left-3 bg-[#242321] text-[#F7F5F0] text-[10px] tracking-wider uppercase px-2 py-0.5">
            -{discount}%
          </span>
        )}

        {isOutOfStock && (
          <span className="absolute bottom-3 left-3 bg-[#F7F5F0]/90 text-[#252525] text-[10px] tracking-widest uppercase px-2.5 py-1">
            Out of Stock
          </span>
        )}

        <button
          type="button"
          onClick={handleWishlist}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center bg-[#F7F5F0]/85 hover:bg-[#FFFFFF] text-[#252525] transition-colors"
        >
          <Heart
            size={15}
            className={isWishlisted ? 'fill-[#A88B70] text-[#A88B70]' : ''}
          />
        </button>
      </Link>

      <div className="flex flex-col gap-1">
        <Link
          to={ROUTES.PRODUCT(product.slug)}
          className="text-sm text-[#252525] hover:text-[#A88B70] transition-colors line-clamp-1"
        >
          {product.name}
        </Link>

        <div className="flex items-center gap-2 text-sm">
          <span className="font-medium text-[#252525]">
            {formatPrice(product.price)}
          </span>
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="text-xs text-[#77736D] line-through">
              {formatPrice(product.originalPrice)}
            </span>
          )}
        </div>

        {uniqueColors.length > 0 && (
          <div className="flex items-center gap-1.5 mt-1">
            {uniqueColors.slice(0, 5).map((c) => (
              <span
                key={c.color}
                title={c.color}
                className="w-3 h-3 rounded-full border border-[#DEDAD2]"
                style={{ backgroundColor: c.hex || '#D4CFC7' }}
              />
            ))}
            {uniqueColors.length > 5 && (
              <span className="text-[10px] text-[#77736D]">
                +{uniqueColors.length - 5}
              </span>
            )}
          </div>
        )}
      </div>
    </article>
  );
};
