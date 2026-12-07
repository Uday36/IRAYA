import React from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ROUTES } from '@/constants';

const NotFoundPage: React.FC = () => (
  <>
    <Helmet>
      <title>404 — Page Not Found | IRAYA</title>
    </Helmet>
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
      <h1
        className="text-8xl font-light text-[#DEDAD2] mb-4"
        style={{ fontFamily: 'var(--font-serif)' }}
      >
        404
      </h1>
      <h2 className="text-2xl font-light text-[#252525] mb-3">Page Not Found</h2>
      <p className="text-sm text-[#77736D] mb-8 max-w-md">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        to={ROUTES.HOME}
        className="inline-flex items-center justify-center px-8 py-4 bg-[#242321] text-white text-xs tracking-widest uppercase hover:bg-[#3A3835] transition-colors"
      >
        Return Home
      </Link>
    </div>
  </>
);

export default NotFoundPage;
