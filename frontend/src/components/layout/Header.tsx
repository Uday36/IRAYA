import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Search, User, Heart, ShoppingBag, Menu, X } from 'lucide-react';
import { useAppSelector } from '@/hooks/useAppSelector';
import { useAppDispatch } from '@/hooks/useAppDispatch';
import { selectCartItemCount } from '@/store/slices/cartSlice';
import { toggleMobileMenu, closeMobileMenu } from '@/store/slices/uiSlice';
import { NAV_LINKS, ROUTES } from '@/constants';

interface HeaderProps {
  announcement?: {
    enabled: boolean;
    text?: string;
    link?: string;
    bgColor?: string;
    textColor?: string;
  };
}

const Header: React.FC<HeaderProps> = ({ announcement }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const cartCount = useAppSelector(selectCartItemCount);
  const wishlistCount = useAppSelector((state) => state.wishlist.productIds.length);
  const { mobileMenuOpen } = useAppSelector((state) => state.ui);
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dispatch(closeMobileMenu());
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileMenuOpen, dispatch]);

  return (
    <>
      {announcement?.enabled && announcement.text && (
        <div
          className="text-center py-2 px-4 text-xs tracking-widest uppercase"
          style={{
            backgroundColor: announcement.bgColor || '#242321',
            color: announcement.textColor || '#F7F5F0',
          }}
        >
          {announcement.link ? (
            <Link to={announcement.link} className="hover:underline">
              {announcement.text}
            </Link>
          ) : (
            announcement.text
          )}
        </div>
      )}

      <header
        className={`sticky top-0 z-[200] w-full shrink-0 bg-[#F7F5F0] border-b transition-shadow duration-200 ${
          scrolled ? 'shadow-sm border-[#DEDAD2]' : 'border-[#EEEAE3]'
        }`}
      >
        <div className="container-iraya">
          <div className="flex items-center justify-between gap-2 h-16 lg:h-20">
            {/* Mobile & Tablet: Menu */}
            <div className="flex items-center lg:hidden">
              <button
                type="button"
                onClick={() => dispatch(toggleMobileMenu())}
                className="p-2 text-[#252525] hover:text-[#A88B70] transition-colors"
                aria-label="Open navigation menu"
                aria-expanded={mobileMenuOpen}
              >
                <Menu size={22} />
              </button>
            </div>

            {/* Logo — Left on desktop, Center on mobile/tablet */}
            <div className="flex-1 lg:flex-none flex justify-center lg:justify-start min-w-0">
              <Link to={ROUTES.HOME} className="flex items-center" aria-label="IRAYA Home">
                <span
                  className="text-xl sm:text-2xl lg:text-3xl tracking-[0.25em] sm:tracking-[0.3em] font-light text-[#252525] whitespace-nowrap"
                  style={{ fontFamily: 'var(--font-serif)' }}
                >
                  IRAYA
                </span>
              </Link>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-6 xl:gap-8" aria-label="Primary">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.href}
                  to={link.href}
                  className={({ isActive }) =>
                    `text-[11px] font-medium tracking-widest uppercase whitespace-nowrap transition-colors duration-150 ${
                      isActive ? 'text-[#A88B70]' : 'text-[#252525] hover:text-[#A88B70]'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>

            {/* Right Icons */}
            <div className="flex items-center gap-0.5 sm:gap-1 lg:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => navigate(ROUTES.SEARCH)}
                className="p-2 text-[#252525] hover:text-[#A88B70] transition-colors"
                aria-label="Search products"
              >
                <Search size={20} />
              </button>

              <Link
                to={isAuthenticated ? ROUTES.ACCOUNT : ROUTES.LOGIN}
                className="hidden lg:flex p-2 text-[#252525] hover:text-[#A88B70] transition-colors"
                aria-label={isAuthenticated ? 'My Account' : 'Sign In'}
              >
                <User size={20} />
              </Link>

              <Link
                to={ROUTES.WISHLIST}
                className="relative p-2 text-[#252525] hover:text-[#A88B70] transition-colors"
                aria-label={`Wishlist (${wishlistCount})`}
              >
                <Heart size={20} />
                {wishlistCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-[#A88B70] text-white text-[9px] rounded-full w-4 h-4 flex items-center justify-center font-medium">
                    {wishlistCount > 9 ? '9+' : wishlistCount}
                  </span>
                )}
              </Link>

              <Link
                to={ROUTES.CART}
                className="relative p-2 text-[#252525] hover:text-[#A88B70] transition-colors"
                aria-label={`Shopping bag (${cartCount})`}
              >
                <ShoppingBag size={20} />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-[#242321] text-white text-[9px] rounded-full w-4 h-4 flex items-center justify-center font-medium">
                    {cartCount > 9 ? '9+' : cartCount}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile & Tablet Menu Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[300] lg:hidden" role="dialog" aria-modal="true" aria-label="Mobile Navigation">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => dispatch(closeMobileMenu())}
          />
          <div className="absolute left-0 top-0 h-full w-72 bg-[#F7F5F0] shadow-xl flex flex-col">
            <div className="flex items-center justify-between p-5 border-b border-[#DEDAD2]">
              <span
                className="text-xl tracking-[0.3em] font-light text-[#252525]"
                style={{ fontFamily: 'var(--font-serif)' }}
              >
                IRAYA
              </span>
              <button
                type="button"
                onClick={() => dispatch(closeMobileMenu())}
                className="p-1 text-[#252525]"
                aria-label="Close navigation menu"
              >
                <X size={22} />
              </button>
            </div>
            <nav className="flex flex-col p-5 gap-1" aria-label="Mobile">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.href}
                  to={link.href}
                  onClick={() => dispatch(closeMobileMenu())}
                  className={({ isActive }) =>
                    `py-3 px-2 text-sm tracking-widest uppercase border-b border-[#EEEAE3] transition-colors ${
                      isActive ? 'text-[#A88B70]' : 'text-[#252525]'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>
            <div className="mt-auto p-5 border-t border-[#DEDAD2]">
              <Link
                to={isAuthenticated ? ROUTES.ACCOUNT : ROUTES.LOGIN}
                onClick={() => dispatch(closeMobileMenu())}
                className="flex items-center gap-3 text-sm text-[#252525] py-2"
              >
                <User size={18} />
                {isAuthenticated ? 'My Account' : 'Login / Register'}
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Header;
