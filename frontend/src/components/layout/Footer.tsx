import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ROUTES } from '@/constants';

const CURRENT_YEAR = new Date().getFullYear();

const Footer: React.FC = () => {
  const [email, setEmail] = useState('');

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error('Please enter your email address.');
      return;
    }
    toast.success('Thank you. Newsletter subscriptions will be synced once backend APIs are enabled.');
    setEmail('');
  };

  return (
    <footer className="bg-[#242321] text-[#F7F5F0]">
      <div className="container-iraya py-16 md:py-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <span
              className="text-2xl tracking-[0.3em] font-light block mb-4 text-[#F7F5F0]"
              style={{ fontFamily: 'var(--font-serif)' }}
            >
              IRAYA
            </span>
            <p className="text-sm text-[#A09A93] leading-relaxed max-w-xs">
              Contemporary fashion designed with intention. Refined silhouettes for the modern wardrobe.
            </p>
          </div>

          {/* Shop */}
          <div>
            <h4 className="text-xs tracking-widest uppercase text-[#77736D] mb-4 font-sans">
              Shop
            </h4>
            <ul className="space-y-3">
              {[
                { label: 'New Arrivals', href: ROUTES.NEW_ARRIVALS },
                { label: 'Women', href: ROUTES.WOMEN },
                { label: 'Men', href: ROUTES.MEN },
                { label: 'Accessories', href: ROUTES.ACCESSORIES },
                { label: 'Collections', href: ROUTES.COLLECTIONS },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    to={item.href}
                    className="text-sm text-[#A09A93] hover:text-[#F7F5F0] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-xs tracking-widest uppercase text-[#77736D] mb-4 font-sans">
              Support
            </h4>
            <ul className="space-y-3">
              {[
                { label: 'Contact Us', href: ROUTES.CONTACT },
                { label: 'FAQ', href: ROUTES.FAQ },
                { label: 'Shipping Policy', href: ROUTES.SHIPPING_POLICY },
                { label: 'Returns & Exchange', href: ROUTES.RETURNS_POLICY },
                { label: 'Track Order', href: ROUTES.ORDERS },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    to={item.href}
                    className="text-sm text-[#A09A93] hover:text-[#F7F5F0] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company & Newsletter */}
          <div className="col-span-2 md:col-span-1">
            <h4 className="text-xs tracking-widest uppercase text-[#77736D] mb-4 font-sans">
              Company
            </h4>
            <ul className="space-y-3">
              {[
                { label: 'About IRAYA', href: ROUTES.ABOUT },
                { label: 'Privacy Policy', href: ROUTES.PRIVACY },
                { label: 'Terms & Conditions', href: ROUTES.TERMS },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    to={item.href}
                    className="text-sm text-[#A09A93] hover:text-[#F7F5F0] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>

            <form onSubmit={handleNewsletterSubmit} className="mt-8">
              <label
                htmlFor="footer-newsletter-email"
                className="block text-xs tracking-widest uppercase text-[#77736D] mb-3"
              >
                Newsletter
              </label>
              <div className="flex">
                <input
                  id="footer-newsletter-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email"
                  className="flex-1 min-w-0 px-3 py-2 bg-[#3A3835] text-sm text-[#F7F5F0] placeholder-[#77736D] outline-none border border-[#3A3835] focus:border-[#A88B70] transition-colors"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#A88B70] text-white text-xs tracking-wider uppercase hover:bg-[#977B61] transition-colors shrink-0"
                >
                  Join
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <div className="border-t border-[#3A3835] py-5">
        <div className="container-iraya flex flex-col md:flex-row items-center justify-between gap-2">
          <p className="text-xs text-[#77736D]">
            © {CURRENT_YEAR} IRAYA. All rights reserved.
          </p>
          <p className="text-xs text-[#77736D]">Contemporary Fashion</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
