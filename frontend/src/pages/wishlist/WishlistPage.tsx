import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useAppSelector } from '@/hooks/useAppSelector';
import { storeService } from '@/services/storeService';
import type { IProduct } from '@/types';
import { ProductCard } from '@/components/product/ProductCard';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { ROUTES } from '@/constants';

const WishlistPage: React.FC = () => {
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  const wishlistIds = useAppSelector((state) => state.wishlist.productIds);
  const [products, setProducts] = useState<IProduct[]>([]);
  const [loading, setLoading] = useState(isAuthenticated);

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    storeService
      .getWishlist()
      .then((items) => {
        if (active) setProducts(items.map((i) => i.product));
      })
      .catch(() => {
        if (active) setProducts([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated, wishlistIds.length]);

  return (
    <>
      <Helmet>
        <title>Wishlist — IRAYA</title>
      </Helmet>
      <div className="container-iraya py-12 md:py-16">
        <h1
          className="text-3xl md:text-4xl font-light pb-6 border-b border-[#DEDAD2] mb-8"
          style={{ fontFamily: 'var(--font-serif)' }}
        >
          Saved Pieces
        </h1>

        {loading ? (
          <div className="py-16 flex justify-center">
            <LoadingSpinner size="lg" />
          </div>
        ) : !isAuthenticated ? (
          <div className="py-16 bg-white border border-[#DEDAD2] text-center px-6">
            <p className="text-sm text-[#77736D] mb-4">
              {wishlistIds.length > 0
                ? `You have ${wishlistIds.length} saved item(s). Sign in to view and sync your wishlist.`
                : 'Sign in to save your favourite pieces.'}
            </p>
            <Link
              to={ROUTES.LOGIN}
              className="inline-block px-8 py-3.5 bg-[#242321] text-[#F7F5F0] text-xs tracking-widest uppercase"
            >
              Sign In
            </Link>
          </div>
        ) : products.length === 0 ? (
          <div className="py-16 bg-white border border-[#DEDAD2] text-center px-6">
            <p className="text-sm text-[#77736D] mb-6">Your wishlist is empty.</p>
            <Link
              to={ROUTES.SHOP}
              className="inline-block px-8 py-3.5 bg-[#242321] text-[#F7F5F0] text-xs tracking-widest uppercase"
            >
              Browse Shop
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default WishlistPage;
