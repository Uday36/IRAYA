import React, { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { storeService } from '@/services/storeService';
import type { IStoreSettings } from '@/types';

const MainLayout: React.FC = () => {
  const [settings, setSettings] = useState<IStoreSettings | null>(null);

  useEffect(() => {
    storeService
      .getPublicSettings()
      .then(setSettings)
      .catch(() => {
        // Storefront continues cleanly if backend is offline
      });
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F5F0]">
      <Header announcement={settings?.announcementBar} />
      <main className="flex-1">
        <Outlet context={{ settings }} />
      </main>
      <Footer />
    </div>
  );
};

export default MainLayout;
