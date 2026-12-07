import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { adminService } from '@/services/adminService';
import type { IStoreSettings } from '@/types';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

const AdminSettingsPage: React.FC = () => {
  const [settings, setSettings] = useState<IStoreSettings | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminService.getSettings().then(setSettings).catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      await adminService.updateSettings({
        metaTitle: settings.metaTitle,
        metaDescription: settings.metaDescription,
        socialLinks: settings.socialLinks,
        freeShippingAbove: settings.freeShippingAbove,
      });
      toast.success('Store settings saved');
    } catch {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (!settings) return null;

  return (
    <>
      <Helmet>
        <title>Store Settings — Admin | IRAYA</title>
      </Helmet>
      <form onSubmit={handleSave} className="max-w-3xl space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-light" style={{ fontFamily: 'var(--font-serif)' }}>
            Store Settings
          </h1>
          <Button type="submit" isLoading={saving}>
            Save Settings
          </Button>
        </div>

        <section className="bg-white border border-[#DEDAD2] p-6 space-y-4">
          <Input
            label="Site Meta Title"
            value={settings.metaTitle || ''}
            onChange={(e) => setSettings({ ...settings, metaTitle: e.target.value })}
          />
          <Input
            label="Site Meta Description"
            value={settings.metaDescription || ''}
            onChange={(e) => setSettings({ ...settings, metaDescription: e.target.value })}
          />
          <Input
            label="Instagram URL"
            value={settings.socialLinks?.instagram || ''}
            onChange={(e) =>
              setSettings({
                ...settings,
                socialLinks: { ...settings.socialLinks, instagram: e.target.value },
              })
            }
          />
          <Input
            label="Free Shipping Above (INR, Optional)"
            type="number"
            value={settings.freeShippingAbove ? String(settings.freeShippingAbove) : ''}
            onChange={(e) =>
              setSettings({
                ...settings,
                freeShippingAbove: e.target.value ? Number(e.target.value) : undefined,
              })
            }
          />
        </section>
      </form>
    </>
  );
};

export default AdminSettingsPage;
