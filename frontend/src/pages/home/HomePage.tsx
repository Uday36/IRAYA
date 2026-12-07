import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { storeService } from '@/services/storeService';
import type { IProduct, IStoreSettings } from '@/types';
import { ProductCard } from '@/components/product/ProductCard';
import { SafeImage, ResponsiveVideo } from '@/components/common/MediaElements';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { FEATURED_PRODUCTS_LIMIT, ROUTES } from '@/constants';

const HomePage: React.FC = () => {
  const [settings, setSettings] = useState<IStoreSettings | null>(null);
  const [featured, setFeatured] = useState<IProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [newsletterEmail, setNewsletterEmail] = useState('');

  useEffect(() => {
    let active = true;
    const loadHome = async () => {
      setLoading(true);
      try {
        const [settingsData, featuredData] = await Promise.all([
          storeService.getPublicSettings().catch(() => null),
          storeService.getFeaturedProducts().catch(() => []),
        ]);
        if (!active) return;
        setSettings(settingsData);
        setFeatured(featuredData.slice(0, FEATURED_PRODUCTS_LIMIT));
      } finally {
        if (active) setLoading(false);
      }
    };
    loadHome();
    return () => {
      active = false;
    };
  }, []);

  const cms = settings?.homepage;
  const hero = cms?.hero;

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) {
      toast.error('Please enter your email address');
      return;
    }
    toast.success('Thank you for subscribing to IRAYA.');
    setNewsletterEmail('');
  };

  return (
    <>
      <Helmet>
        <title>{settings?.metaTitle || 'IRAYA — Contemporary Fashion'}</title>
        <meta
          name="description"
          content={
            settings?.metaDescription ||
            'Discover IRAYA — contemporary fashion for women and men.'
          }
        />
      </Helmet>

      {/* Hero Section — Driven by Admin CMS (Image or Video) */}
      <section className="relative min-h-[78vh] md:min-h-[85vh] bg-[#EEEAE3] flex items-center overflow-hidden">
        {hero?.mediaType === 'video' && hero?.videoUrl ? (
          <>
            <ResponsiveVideo
              src={hero.videoUrl}
              poster={hero.videoPosterUrl || hero.desktopImageUrl}
              fallbackImage={hero.desktopImageUrl}
              alt={hero.heading || 'IRAYA'}
              lazy={false}
              className="absolute inset-0 w-full h-full"
            />
            <div className="absolute inset-0 bg-[#242321]/35" />
          </>
        ) : (
          <>
            {hero?.desktopImageUrl && (
              <SafeImage
                src={hero.desktopImageUrl}
                alt={hero.heading || 'IRAYA'}
                cloudinaryWidth={1600}
                loading="eager"
                className="hidden md:block absolute inset-0 w-full h-full object-cover"
              />
            )}
            {(hero?.mobileImageUrl || hero?.desktopImageUrl) && (
              <SafeImage
                src={hero.mobileImageUrl || hero.desktopImageUrl}
                alt={hero.heading || 'IRAYA'}
                cloudinaryWidth={900}
                loading="eager"
                className="md:hidden absolute inset-0 w-full h-full object-cover"
              />
            )}
            {hero?.desktopImageUrl && (
              <div className="absolute inset-0 bg-[#242321]/35" />
            )}
          </>
        )}

        <div className="relative z-10 container-iraya py-20">
          <div
            className={`max-w-xl ${
              hero?.desktopImageUrl || hero?.videoUrl ? 'text-[#F7F5F0]' : 'text-[#252525]'
            }`}
          >
            {hero?.eyebrow && (
              <p className="text-[11px] tracking-[0.28em] uppercase mb-4 opacity-85">
                {hero.eyebrow}
              </p>
            )}
            <h1
              className="text-5xl md:text-7xl font-light tracking-tight mb-5"
              style={{
                fontFamily: 'var(--font-serif)',
                color: hero?.desktopImageUrl || hero?.videoUrl ? '#F7F5F0' : '#252525',
              }}
            >
              {hero?.heading || 'Form & Poise'}
            </h1>
            {hero?.subheading && (
              <p className="text-sm md:text-base mb-9 leading-relaxed opacity-90 max-w-md">
                {hero.subheading}
              </p>
            )}
            <div className="flex flex-wrap gap-4">
              <Link
                to={hero?.primaryCtaLink || ROUTES.WOMEN}
                className="inline-flex items-center justify-center px-8 py-4 bg-[#242321] text-[#F7F5F0] text-xs tracking-widest uppercase hover:bg-[#3A3835] transition-colors"
              >
                {hero?.primaryCtaLabel || 'Shop Women'}
              </Link>
              {hero?.secondaryCtaLabel && (
                <Link
                  to={hero.secondaryCtaLink || ROUTES.MEN}
                  className={`inline-flex items-center justify-center px-8 py-4 border text-xs tracking-widest uppercase transition-colors ${
                    hero?.desktopImageUrl
                      ? 'border-[#F7F5F0] text-[#F7F5F0] hover:bg-[#F7F5F0] hover:text-[#242321]'
                      : 'border-[#242321] text-[#242321] hover:bg-[#242321] hover:text-[#F7F5F0]'
                  }`}
                >
                  {hero.secondaryCtaLabel}
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products — Strictly max 10, fetched dynamically */}
      <section className="py-16 md:py-24 container-iraya">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            {cms?.featuredSection?.eyebrow && (
              <p className="text-[11px] tracking-[0.25em] uppercase text-[#77736D] mb-2">
                {cms.featuredSection.eyebrow}
              </p>
            )}
            <h2
              className="text-3xl md:text-4xl font-light text-[#252525]"
              style={{ fontFamily: 'var(--font-serif)' }}
            >
              {cms?.featuredSection?.heading || 'Featured Pieces'}
            </h2>
          </div>
          <Link
            to={cms?.featuredSection?.viewAllLink || ROUTES.SHOP}
            className="text-xs tracking-widest uppercase text-[#252525] border-b border-[#252525] pb-1 hover:text-[#A88B70] hover:border-[#A88B70] transition-colors self-start md:self-auto"
          >
            {cms?.featuredSection?.viewAllLabel || 'View All Products'}
          </Link>
        </div>

        {loading ? (
          <div className="py-16 flex justify-center">
            <LoadingSpinner size="lg" />
          </div>
        ) : featured.length === 0 ? (
          <div className="py-16 border border-[#DEDAD2] bg-white text-center px-6">
            <p className="text-sm text-[#77736D] mb-4">
              No featured products are published yet.
            </p>
            <Link
              to={ROUTES.SHOP}
              className="inline-flex items-center justify-center px-6 py-3 bg-[#242321] text-[#F7F5F0] text-xs tracking-widest uppercase"
            >
              Browse Catalogue
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-4 gap-y-10 md:gap-x-6">
            {featured.slice(0, FEATURED_PRODUCTS_LIMIT).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Category Showcase — Driven by Admin CMS */}
      {(cms?.categoryShowcase?.length ?? 0) > 0 && (
        <section className="py-16 bg-[#EEEAE3]">
          <div className="container-iraya">
            <p className="text-[11px] tracking-[0.25em] uppercase text-[#77736D] mb-2">
              Explore
            </p>
            <h2
              className="text-3xl md:text-4xl font-light text-[#252525] mb-10"
              style={{ fontFamily: 'var(--font-serif)' }}
            >
              Shop by Category
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {cms!.categoryShowcase.map((cat, idx) => (
                <Link
                  key={`${cat.title}-${idx}`}
                  to={cat.link}
                  className="group relative block aspect-[4/5] bg-[#DEDAD2] overflow-hidden"
                >
                  {cat.imageUrl && (
                    <img
                      src={cat.imageUrl}
                      alt={cat.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#242321]/65 via-transparent to-transparent" />
                  <div className="absolute bottom-6 left-6 right-6 text-[#F7F5F0]">
                    <h3
                      className="text-2xl font-light text-[#F7F5F0]"
                      style={{ fontFamily: 'var(--font-serif)' }}
                    >
                      {cat.title}
                    </h3>
                    {cat.subtitle && (
                      <p className="text-xs tracking-wider uppercase opacity-85 mt-1">
                        {cat.subtitle}
                      </p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Optional Promotional Banner — Driven by Admin CMS */}
      {cms?.promotionalSection?.enabled && (
        <section className="py-16 md:py-24 container-iraya">
          <div className="grid grid-cols-1 md:grid-cols-2 bg-[#242321] text-[#F7F5F0]">
            <div className="p-10 md:p-16 flex flex-col justify-center">
              {cms.promotionalSection.eyebrow && (
                <p className="text-[11px] tracking-[0.25em] uppercase text-[#A88B70] mb-3">
                  {cms.promotionalSection.eyebrow}
                </p>
              )}
              <h2
                className="text-3xl md:text-4xl font-light text-[#F7F5F0] mb-4"
                style={{ fontFamily: 'var(--font-serif)' }}
              >
                {cms.promotionalSection.heading}
              </h2>
              {cms.promotionalSection.description && (
                <p className="text-sm text-[#DEDAD2] leading-relaxed mb-8">
                  {cms.promotionalSection.description}
                </p>
              )}
              {cms.promotionalSection.ctaLabel && (
                <Link
                  to={cms.promotionalSection.ctaLink || ROUTES.COLLECTIONS}
                  className="self-start px-8 py-3.5 bg-[#A88B70] text-white text-xs tracking-widest uppercase hover:bg-[#977B61] transition-colors"
                >
                  {cms.promotionalSection.ctaLabel}
                </Link>
              )}
            </div>
            <div className="min-h-[300px] bg-[#3A3835]">
              {cms.promotionalSection.mediaType === 'video' && cms.promotionalSection.videoUrl ? (
                <ResponsiveVideo
                  src={cms.promotionalSection.videoUrl}
                  poster={cms.promotionalSection.videoPosterUrl || cms.promotionalSection.imageUrl}
                  fallbackImage={cms.promotionalSection.imageUrl}
                  alt={cms.promotionalSection.heading || 'Promotion'}
                  lazy
                  className="w-full h-full min-h-[300px]"
                />
              ) : (
                cms.promotionalSection.imageUrl && (
                  <SafeImage
                    src={cms.promotionalSection.imageUrl}
                    alt={cms.promotionalSection.heading || 'Promotion'}
                    cloudinaryWidth={1200}
                    className="w-full h-full object-cover"
                  />
                )
              )}
            </div>
          </div>
        </section>
      )}

      {/* Editorial Brand Section — Driven by Admin CMS */}
      {cms?.editorialSection && (
        <section className="py-16 md:py-24 container-iraya">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16 items-center">
            <div className="aspect-[4/5] bg-[#EEEAE3] overflow-hidden">
              {cms.editorialSection.imageUrl ? (
                <img
                  src={cms.editorialSection.imageUrl}
                  alt={cms.editorialSection.heading}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs tracking-[0.3em] uppercase text-[#77736D]">
                  IRAYA
                </div>
              )}
            </div>
            <div className="max-w-lg">
              {cms.editorialSection.eyebrow && (
                <p className="text-[11px] tracking-[0.25em] uppercase text-[#77736D] mb-3">
                  {cms.editorialSection.eyebrow}
                </p>
              )}
              <h2
                className="text-3xl md:text-5xl font-light text-[#252525] mb-6"
                style={{ fontFamily: 'var(--font-serif)' }}
              >
                {cms.editorialSection.heading}
              </h2>
              <p className="text-sm md:text-base text-[#77736D] leading-relaxed mb-8">
                {cms.editorialSection.body}
              </p>
              {cms.editorialSection.ctaLabel && (
                <Link
                  to={cms.editorialSection.ctaLink || ROUTES.ABOUT}
                  className="inline-flex items-center justify-center px-8 py-4 border border-[#242321] text-[#242321] text-xs tracking-widest uppercase hover:bg-[#242321] hover:text-[#F7F5F0] transition-colors"
                >
                  {cms.editorialSection.ctaLabel}
                </Link>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Newsletter Section — Driven by Admin CMS */}
      {cms?.newsletterSection?.enabled !== false && (
        <section className="py-16 md:py-20 bg-[#EEEAE3] border-t border-[#DEDAD2]">
          <div className="container-iraya max-w-xl text-center">
            <h2
              className="text-3xl font-light text-[#252525] mb-3"
              style={{ fontFamily: 'var(--font-serif)' }}
            >
              {cms?.newsletterSection?.heading || 'Stay Informed'}
            </h2>
            <p className="text-sm text-[#77736D] mb-8">
              {cms?.newsletterSection?.subheading ||
                'Receive updates on new arrivals and seasonal releases.'}
            </p>
            <form onSubmit={handleNewsletter} className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email"
                className="flex-1 px-4 py-3.5 bg-white border border-[#DEDAD2] text-sm text-[#252525] focus:outline-none focus:border-[#A88B70]"
              />
              <button
                type="submit"
                className="px-8 py-3.5 bg-[#242321] text-[#F7F5F0] text-xs tracking-widest uppercase hover:bg-[#3A3835] transition-colors"
              >
                {cms?.newsletterSection?.buttonLabel || 'Subscribe'}
              </button>
            </form>
          </div>
        </section>
      )}
    </>
  );
};

export default HomePage;
