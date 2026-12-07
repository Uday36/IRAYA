import React, { Suspense, lazy, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { PageLoader } from '@/components/ui/LoadingSpinner';
import MainLayout from '@/layouts/MainLayout';
import AdminLayout from '@/layouts/AdminLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { ScrollManager } from '@/components/common/ScrollManager';
import { useAppDispatch } from '@/hooks/useAppDispatch';
import { useAppSelector } from '@/hooks/useAppSelector';
import { authService } from '@/services/storeService';
import { logout, setLoading, setUser } from '@/store/slices/authSlice';

const HomePage = lazy(() => import('@/pages/home/HomePage'));
const ShopPage = lazy(() => import('@/pages/shop/ShopPage'));
const ProductDetailPage = lazy(() => import('@/pages/product/ProductDetailPage'));
const CartPage = lazy(() => import('@/pages/cart/CartPage'));
const WishlistPage = lazy(() => import('@/pages/wishlist/WishlistPage'));
const CheckoutPage = lazy(() => import('@/pages/checkout/CheckoutPage'));
const LoginPage = lazy(() => import('@/pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('@/pages/auth/RegisterPage'));
const AccountPage = lazy(() => import('@/pages/account/AccountPage'));
const InfoPage = lazy(() => import('@/pages/informational/InfoPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

const AdminDashboardPage = lazy(() => import('@/pages/admin/AdminDashboardPage'));
const AdminProductsPage = lazy(() => import('@/pages/admin/AdminProductsPage'));
const AdminProductFormPage = lazy(() => import('@/pages/admin/AdminProductFormPage'));
const AdminCategoriesPage = lazy(() => import('@/pages/admin/AdminCategoriesPage'));
const AdminCollectionsPage = lazy(() => import('@/pages/admin/AdminCollectionsPage'));
const AdminInventoryPage = lazy(() => import('@/pages/admin/AdminInventoryPage'));
const AdminOrdersPage = lazy(() => import('@/pages/admin/AdminOrdersPage'));
const AdminCouponsPage = lazy(() => import('@/pages/admin/AdminCouponsPage'));
const AdminHomepageCMSPage = lazy(() => import('@/pages/admin/AdminHomepageCMSPage'));
const AdminMediaLibraryPage = lazy(() => import('@/pages/admin/AdminMediaLibraryPage'));
const AdminSettingsPage = lazy(() => import('@/pages/admin/AdminSettingsPage'));
const AdminProfilePage = lazy(() => import('@/pages/admin/AdminProfilePage'));

const App: React.FC = () => {
  const dispatch = useAppDispatch();
  const token = useAppSelector((state) => state.auth.token);

  useEffect(() => {
    if (!token) {
      dispatch(setLoading(false));
      return;
    }
    authService
      .getMe()
      .then((user) => dispatch(setUser(user)))
      .catch(() => dispatch(logout()));
  }, [token, dispatch]);

  return (
    <Suspense fallback={<PageLoader />}>
      <ScrollManager />
      <Routes>
        {/* Storefront Routes */}
        <Route element={<MainLayout />}>
          <Route index element={<HomePage />} />
          <Route path="/shop" element={<ShopPage pageTitle="All Products" />} />
          <Route path="/new-arrivals" element={<ShopPage pageTitle="New Arrivals" />} />
          <Route path="/women" element={<ShopPage defaultGender="women" pageTitle="Women" />} />
          <Route path="/men" element={<ShopPage defaultGender="men" pageTitle="Men" />} />
          <Route
            path="/accessories"
            element={<ShopPage defaultCategorySlug="accessories" pageTitle="Accessories" />}
          />
          <Route
            path="/collections"
            element={<ShopPage isCollectionsPage pageTitle="Collections" />}
          />
          <Route
            path="/collections/:slug"
            element={<ShopPage isCollectionsPage pageTitle="Collection" />}
          />
          <Route path="/search" element={<ShopPage isSearchPage pageTitle="Search" />} />
          <Route path="/product/:slug" element={<ProductDetailPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/auth/login" element={<LoginPage />} />
          <Route path="/auth/register" element={<RegisterPage />} />

          {/* Customer Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/account" element={<AccountPage />} />
            <Route path="/account/orders" element={<AccountPage />} />
          </Route>

          {/* Informational Pages */}
          <Route
            path="/about"
            element={
              <InfoPage
                title="About IRAYA"
                body="IRAYA is a contemporary fashion house focused on clean proportions, considered materials, and enduring wardrobe essentials for women and men."
              />
            }
          />
          <Route
            path="/contact"
            element={
              <InfoPage
                title="Contact Us"
                body="For order assistance, sizing guidance, or general inquiries, reach our client care team at support@iraya.in."
              />
            }
          />
          <Route
            path="/faq"
            element={
              <InfoPage
                title="Frequently Asked Questions"
                body="Orders are packed and dispatched directly by IRAYA. You can track your order status anytime from your Account page."
              />
            }
          />
          <Route
            path="/shipping-policy"
            element={
              <InfoPage
                title="Shipping Policy"
                body="All orders are fulfilled directly from our inventory. Tracking details are updated in your order summary once dispatched."
              />
            }
          />
          <Route
            path="/returns-policy"
            element={
              <InfoPage
                title="Returns & Exchange Policy"
                body="Eligible unworn items with original tags may be requested for return from your Account order details."
              />
            }
          />
          <Route
            path="/privacy-policy"
            element={
              <InfoPage
                title="Privacy Policy"
                body="IRAYA respects your privacy and processes customer data solely to fulfil orders and provide account services."
              />
            }
          />
          <Route
            path="/terms-and-conditions"
            element={
              <InfoPage
                title="Terms & Conditions"
                body="All prices are listed in INR. Orders are subject to real-time inventory availability."
              />
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* Admin Protected Routes */}
        <Route element={<ProtectedRoute adminOnly />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="products/new" element={<AdminProductFormPage />} />
            <Route path="products/:id/edit" element={<AdminProductFormPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
            <Route path="collections" element={<AdminCollectionsPage />} />
            <Route path="inventory" element={<AdminInventoryPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="coupons" element={<AdminCouponsPage />} />
            <Route path="homepage-cms" element={<AdminHomepageCMSPage />} />
            <Route path="media" element={<AdminMediaLibraryPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
            <Route path="profile" element={<AdminProfilePage />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
};

export default App;
