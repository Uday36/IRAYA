import { useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

const scrollPositions = new Map<string, number>();

export const ScrollManager: React.FC = () => {
  const location = useLocation();
  const navigationType = useNavigationType();
  const prevPathnameRef = useRef(location.pathname);
  const prevPageRef = useRef(new URLSearchParams(location.search).get('page'));

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
  }, []);

  // Save scroll position for current history entry
  useEffect(() => {
    const key = location.key || `${location.pathname}${location.search}`;
    const handleScroll = () => {
      scrollPositions.set(key, window.scrollY);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      scrollPositions.set(key, window.scrollY);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [location.key, location.pathname, location.search]);

  useEffect(() => {
    const key = location.key || `${location.pathname}${location.search}`;
    const currentPage = new URLSearchParams(location.search).get('page');
    const pathnameChanged = prevPathnameRef.current !== location.pathname;
    const pageChanged = prevPageRef.current !== currentPage;

    prevPathnameRef.current = location.pathname;
    prevPageRef.current = currentPage;

    if (location.hash) {
      const targetId = location.hash.slice(1);
      requestAnimationFrame(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
      return;
    }

    if (navigationType === 'POP') {
      const savedY = scrollPositions.get(key) ?? 0;
      requestAnimationFrame(() => {
        window.scrollTo({ top: savedY, left: 0, behavior: 'instant' as ScrollBehavior });
      });
      return;
    }

    if (pathnameChanged || pageChanged) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, [location.key, location.pathname, location.search, location.hash, navigationType]);

  return null;
};
