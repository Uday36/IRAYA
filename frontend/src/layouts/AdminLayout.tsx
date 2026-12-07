import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  Layers,
  Boxes,
  ShoppingBag,
  Tag,
  LayoutTemplate,
  Image as ImageIcon,
  Settings,
  UserCog,
  ExternalLink,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAppDispatch } from '@/hooks/useAppDispatch';
import { useAppSelector } from '@/hooks/useAppSelector';
import { logout } from '@/store/slices/authSlice';
import { authService } from '@/services/storeService';
import { ROUTES } from '@/constants';

const ADMIN_NAV = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Products', to: '/admin/products', icon: Package },
  { label: 'Categories', to: '/admin/categories', icon: FolderTree },
  { label: 'Collections', to: '/admin/collections', icon: Layers },
  { label: 'Inventory', to: '/admin/inventory', icon: Boxes },
  { label: 'Orders', to: '/admin/orders', icon: ShoppingBag },
  { label: 'Coupons', to: '/admin/coupons', icon: Tag },
  { label: 'Homepage CMS', to: '/admin/homepage-cms', icon: LayoutTemplate },
  { label: 'Media Library', to: '/admin/media', icon: ImageIcon },
  { label: 'Store Settings', to: '/admin/settings', icon: Settings },
  { label: 'Admin Profile', to: '/admin/profile', icon: UserCog },
];

const AdminLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAppSelector((state) => state.auth);

  const handleLogout = async () => {
    await authService.logout().catch(() => {});
    dispatch(logout());
    navigate(ROUTES.LOGIN);
  };

  const SidebarContent = (
    <div className="flex flex-col h-full bg-[#242321] text-[#F7F5F0]">
      <div className="p-6 border-b border-[#3A3835] flex items-center justify-between">
        <div>
          <span
            className="text-2xl tracking-[0.28em] font-light block"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            IRAYA
          </span>
          <span className="text-[10px] tracking-widest uppercase text-[#A88B70]">
            Admin CMS
          </span>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden text-[#A09A93]"
          aria-label="Close sidebar"
        >
          <X size={20} />
        </button>
      </div>

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 text-xs tracking-wider uppercase transition-colors ${
                  isActive
                    ? 'bg-[#A88B70] text-white'
                    : 'text-[#DEDAD2] hover:bg-[#3A3835] hover:text-white'
                }`
              }
            >
              <Icon size={16} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[#3A3835] space-y-2">
        <p className="px-2 text-xs text-[#A09A93] truncate">{user?.email}</p>
        <Link
          to={ROUTES.HOME}
          className="flex items-center gap-2 px-3 py-2 text-xs text-[#DEDAD2] hover:text-white"
        >
          <ExternalLink size={14} /> View Storefront
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[#DEDAD2] hover:text-white text-left"
        >
          <LogOut size={14} /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F7F5F0]">
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-[400] lg:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative w-64 h-full">{SidebarContent}</div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-[#DEDAD2] px-6 flex items-center justify-between lg:justify-end">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 text-[#252525]"
            aria-label="Open admin menu"
          >
            <Menu size={20} />
          </button>
          <div className="text-xs tracking-widest uppercase text-[#77736D]">
            Self-Fulfilment Operations
          </div>
        </header>

        <main className="flex-1 p-6 md:p-8 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
