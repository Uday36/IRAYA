import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { Film, Upload } from 'lucide-react';
import { adminService } from '@/services/adminService';
import type { IHomepageCMS, IStoreSettings } from '@/types';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { SafeImage } from '@/components/common/MediaElements';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

const AdminHomepageCMSPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [announcement, setAnnouncement] = useState<IStoreSettings['announcementBar']>({
    enabled: false,
    text: '',
    link: '',
    bgColor: '#242321',
    textColor: '#F7F5F0',
  });
  const [cms, setCms] = useState<IHomepageCMS | null>(null);

  useEffect(() => {
    adminService
      .getSettings()
      .then((s) => {
        setAnnouncement(s.announcementBar);
        setCms(s.homepage);
      })
      .catch(() => toast.error('Failed to load CMS settings'))
      .finally(() => setLoading(false));
  }, []);

  const uploadSingleImage = async (
    file: File | undefined,
    onDone: (url: string, publicId: string) => void
  ) => {
    if (!file) return;
    setUploadProgress(0);
    try {
      const assets = await adminService.uploadMediaImages([file], 'iraya/cms', setUploadProgress);
      if (assets[0]) {
        onDone(assets[0].url, assets[0].publicId);
        toast.success('Image uploaded to Cloudinary');
      }
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Image upload failed';
      toast.error(msg);
    } finally {
      setUploadProgress(null);
    }
  };

  const uploadSingleVideo = async (
    file: File | undefined,
    onDone: (url: string, publicId: string, posterUrl: string) => void
  ) => {
    if (!file) return;
    setUploadProgress(0);
    try {
      const asset = await adminService.uploadMediaVideo(file, 'iraya/videos', setUploadProgress);
      onDone(asset.url, asset.publicId, asset.thumbnailUrl || '');
      toast.success('Video uploaded to Cloudinary');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Video upload failed';
      toast.error(msg);
    } finally {
      setUploadProgress(null);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cms) return;
    setSaving(true);
    try {
      await Promise.all([
        adminService.updateAnnouncementBar(announcement),
        adminService.updateHomepageCMS(cms),
      ]);
      toast.success('Homepage CMS & Announcement updated on storefront');
    } catch {
      toast.error('Failed to save Homepage CMS');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !cms) {
    return (
      <div className="py-20 flex justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Homepage CMS — Admin | IRAYA</title>
      </Helmet>

      <form onSubmit={handleSave} className="max-w-4xl space-y-8">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-light" style={{ fontFamily: 'var(--font-serif)' }}>
            Homepage CMS
          </h1>
          <Button type="submit" isLoading={saving} size="lg">
            Publish CMS Changes
          </Button>
        </div>

        {uploadProgress !== null && (
          <div className="bg-white border border-[#DEDAD2] p-4">
            <div className="flex justify-between text-xs mb-1">
              <span>Uploading media to Cloudinary...</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="w-full h-1.5 bg-[#EEEAE3]">
              <div
                className="h-full bg-[#A88B70] transition-all"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Announcement Bar */}
        <section className="bg-white border border-[#DEDAD2] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-light" style={{ fontFamily: 'var(--font-serif)' }}>
              Announcement Bar
            </h2>
            <label className="inline-flex items-center gap-2 text-xs uppercase tracking-wider">
              <input
                type="checkbox"
                checked={announcement.enabled}
                onChange={(e) =>
                  setAnnouncement((a) => ({ ...a, enabled: e.target.checked }))
                }
              />
              Enabled
            </label>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Announcement Text"
              value={announcement.text || ''}
              onChange={(e) => setAnnouncement((a) => ({ ...a, text: e.target.value }))}
            />
            <Input
              label="Destination Link"
              value={announcement.link || ''}
              onChange={(e) => setAnnouncement((a) => ({ ...a, link: e.target.value }))}
            />
          </div>
        </section>

        {/* Hero Section */}
        <section className="bg-white border border-[#DEDAD2] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-light" style={{ fontFamily: 'var(--font-serif)' }}>
              Hero Banner (Image or Video)
            </h2>
            <select
              value={cms.hero.mediaType || 'image'}
              onChange={(e) =>
                setCms({
                  ...cms,
                  hero: { ...cms.hero, mediaType: e.target.value as 'image' | 'video' },
                })
              }
              className="px-3 py-1.5 border border-[#DEDAD2] text-xs uppercase"
            >
              <option value="image">Image Hero</option>
              <option value="video">Video Hero</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Eyebrow"
              value={cms.hero.eyebrow || ''}
              onChange={(e) =>
                setCms({ ...cms, hero: { ...cms.hero, eyebrow: e.target.value } })
              }
            />
            <Input
              label="Heading"
              value={cms.hero.heading}
              onChange={(e) =>
                setCms({ ...cms, hero: { ...cms.hero, heading: e.target.value } })
              }
            />

            <div className="space-y-2">
              <Input
                label="Desktop Image URL"
                value={cms.hero.desktopImageUrl}
                onChange={(e) =>
                  setCms({ ...cms, hero: { ...cms.hero, desktopImageUrl: e.target.value } })
                }
              />
              <label className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#A88B70] cursor-pointer">
                <Upload size={13} /> Upload Desktop Image
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) =>
                    uploadSingleImage(e.target.files?.[0], (url, publicId) =>
                      setCms({
                        ...cms,
                        hero: {
                          ...cms.hero,
                          desktopImageUrl: url,
                          desktopImagePublicId: publicId,
                        },
                      })
                    )
                  }
                />
              </label>
            </div>

            <div className="space-y-2">
              <Input
                label="Mobile Image URL (Optional)"
                value={cms.hero.mobileImageUrl || ''}
                onChange={(e) =>
                  setCms({ ...cms, hero: { ...cms.hero, mobileImageUrl: e.target.value } })
                }
              />
              <label className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#A88B70] cursor-pointer">
                <Upload size={13} /> Upload Mobile Image
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) =>
                    uploadSingleImage(e.target.files?.[0], (url, publicId) =>
                      setCms({
                        ...cms,
                        hero: {
                          ...cms.hero,
                          mobileImageUrl: url,
                          mobileImagePublicId: publicId,
                        },
                      })
                    )
                  }
                />
              </label>
            </div>

            {cms.hero.mediaType === 'video' && (
              <>
                <div className="space-y-2">
                  <Input
                    label="Hero Video URL (MP4 / WEBM)"
                    value={cms.hero.videoUrl || ''}
                    onChange={(e) =>
                      setCms({ ...cms, hero: { ...cms.hero, videoUrl: e.target.value } })
                    }
                  />
                  <label className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#A88B70] cursor-pointer">
                    <Film size={13} /> Upload Hero Video
                    <input
                      type="file"
                      accept="video/mp4,video/webm"
                      className="hidden"
                      onChange={(e) =>
                        uploadSingleVideo(e.target.files?.[0], (url, publicId, poster) =>
                          setCms({
                            ...cms,
                            hero: {
                              ...cms.hero,
                              videoUrl: url,
                              videoPublicId: publicId,
                              videoPosterUrl: cms.hero.videoPosterUrl || poster,
                            },
                          })
                        )
                      }
                    />
                  </label>
                </div>
                <Input
                  label="Hero Video Poster URL"
                  value={cms.hero.videoPosterUrl || ''}
                  onChange={(e) =>
                    setCms({ ...cms, hero: { ...cms.hero, videoPosterUrl: e.target.value } })
                  }
                />
              </>
            )}

            <Input
              label="Primary CTA Label"
              value={cms.hero.primaryCtaLabel}
              onChange={(e) =>
                setCms({ ...cms, hero: { ...cms.hero, primaryCtaLabel: e.target.value } })
              }
            />
            <Input
              label="Primary CTA Link"
              value={cms.hero.primaryCtaLink}
              onChange={(e) =>
                setCms({ ...cms, hero: { ...cms.hero, primaryCtaLink: e.target.value } })
              }
            />
            <Input
              label="Secondary CTA Label"
              value={cms.hero.secondaryCtaLabel || ''}
              onChange={(e) =>
                setCms({ ...cms, hero: { ...cms.hero, secondaryCtaLabel: e.target.value } })
              }
            />
            <Input
              label="Secondary CTA Link"
              value={cms.hero.secondaryCtaLink || ''}
              onChange={(e) =>
                setCms({ ...cms, hero: { ...cms.hero, secondaryCtaLink: e.target.value } })
              }
            />
          </div>
          <Input
            label="Subheading"
            value={cms.hero.subheading || ''}
            onChange={(e) =>
              setCms({ ...cms, hero: { ...cms.hero, subheading: e.target.value } })
            }
          />
        </section>

        {/* Featured Section */}
        <section className="bg-white border border-[#DEDAD2] p-6 space-y-4">
          <h2 className="text-lg font-light" style={{ fontFamily: 'var(--font-serif)' }}>
            Featured Products Section (Max 10)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Section Heading"
              value={cms.featuredSection.heading}
              onChange={(e) =>
                setCms({
                  ...cms,
                  featuredSection: { ...cms.featuredSection, heading: e.target.value },
                })
              }
            />
            <Input
              label="View All Label"
              value={cms.featuredSection.viewAllLabel || ''}
              onChange={(e) =>
                setCms({
                  ...cms,
                  featuredSection: { ...cms.featuredSection, viewAllLabel: e.target.value },
                })
              }
            />
          </div>
        </section>

        {/* Category Showcase */}
        <section className="bg-white border border-[#DEDAD2] p-6 space-y-4">
          <h2 className="text-lg font-light" style={{ fontFamily: 'var(--font-serif)' }}>
            Category Showcase
          </h2>
          <div className="space-y-4">
            {cms.categoryShowcase.map((item, idx) => (
              <div key={idx} className="grid grid-cols-1 md:grid-cols-4 gap-3 p-3 bg-[#F7F5F0] items-start">
                <Input
                  label="Title"
                  value={item.title}
                  onChange={(e) => {
                    const next = [...cms.categoryShowcase];
                    next[idx] = { ...item, title: e.target.value };
                    setCms({ ...cms, categoryShowcase: next });
                  }}
                />
                <Input
                  label="Subtitle"
                  value={item.subtitle || ''}
                  onChange={(e) => {
                    const next = [...cms.categoryShowcase];
                    next[idx] = { ...item, subtitle: e.target.value };
                    setCms({ ...cms, categoryShowcase: next });
                  }}
                />
                <div className="space-y-1.5">
                  <Input
                    label="Image URL"
                    value={item.imageUrl}
                    onChange={(e) => {
                      const next = [...cms.categoryShowcase];
                      next[idx] = { ...item, imageUrl: e.target.value };
                      setCms({ ...cms, categoryShowcase: next });
                    }}
                  />
                  <label className="inline-flex items-center gap-1 text-[11px] uppercase tracking-wider text-[#A88B70] cursor-pointer">
                    <Upload size={12} /> Upload
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) =>
                        uploadSingleImage(e.target.files?.[0], (url, publicId) => {
                          const next = [...cms.categoryShowcase];
                          next[idx] = { ...item, imageUrl: url, imagePublicId: publicId };
                          setCms({ ...cms, categoryShowcase: next });
                        })
                      }
                    />
                  </label>
                </div>
                <Input
                  label="Link"
                  value={item.link}
                  onChange={(e) => {
                    const next = [...cms.categoryShowcase];
                    next[idx] = { ...item, link: e.target.value };
                    setCms({ ...cms, categoryShowcase: next });
                  }}
                />
              </div>
            ))}
          </div>
        </section>

        {/* Promotional Banner */}
        <section className="bg-white border border-[#DEDAD2] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-light" style={{ fontFamily: 'var(--font-serif)' }}>
              Promotional Banner
            </h2>
            <div className="flex items-center gap-4">
              <select
                value={cms.promotionalSection.mediaType || 'image'}
                onChange={(e) =>
                  setCms({
                    ...cms,
                    promotionalSection: {
                      ...cms.promotionalSection,
                      mediaType: e.target.value as 'image' | 'video',
                    },
                  })
                }
                className="px-3 py-1 border border-[#DEDAD2] text-xs uppercase"
              >
                <option value="image">Image</option>
                <option value="video">Video</option>
              </select>
              <label className="inline-flex items-center gap-2 text-xs uppercase tracking-wider">
                <input
                  type="checkbox"
                  checked={cms.promotionalSection.enabled}
                  onChange={(e) =>
                    setCms({
                      ...cms,
                      promotionalSection: {
                        ...cms.promotionalSection,
                        enabled: e.target.checked,
                      },
                    })
                  }
                />
                Enabled
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Heading"
              value={cms.promotionalSection.heading || ''}
              onChange={(e) =>
                setCms({
                  ...cms,
                  promotionalSection: { ...cms.promotionalSection, heading: e.target.value },
                })
              }
            />
            <div className="space-y-2">
              <Input
                label="Image / Fallback URL"
                value={cms.promotionalSection.imageUrl || ''}
                onChange={(e) =>
                  setCms({
                    ...cms,
                    promotionalSection: { ...cms.promotionalSection, imageUrl: e.target.value },
                  })
                }
              />
              <label className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#A88B70] cursor-pointer">
                <Upload size={13} /> Upload Promo Image
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) =>
                    uploadSingleImage(e.target.files?.[0], (url, publicId) =>
                      setCms({
                        ...cms,
                        promotionalSection: {
                          ...cms.promotionalSection,
                          imageUrl: url,
                          imagePublicId: publicId,
                        },
                      })
                    )
                  }
                />
              </label>
            </div>

            {cms.promotionalSection.mediaType === 'video' && (
              <div className="space-y-2 md:col-span-2">
                <Input
                  label="Promotional Video URL"
                  value={cms.promotionalSection.videoUrl || ''}
                  onChange={(e) =>
                    setCms({
                      ...cms,
                      promotionalSection: { ...cms.promotionalSection, videoUrl: e.target.value },
                    })
                  }
                />
                <label className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#A88B70] cursor-pointer">
                  <Film size={13} /> Upload Promo Video
                  <input
                    type="file"
                    accept="video/mp4,video/webm"
                    className="hidden"
                    onChange={(e) =>
                      uploadSingleVideo(e.target.files?.[0], (url, publicId, poster) =>
                        setCms({
                          ...cms,
                          promotionalSection: {
                            ...cms.promotionalSection,
                            videoUrl: url,
                            videoPublicId: publicId,
                            videoPosterUrl: poster,
                          },
                        })
                      )
                    }
                  />
                </label>
              </div>
            )}

            <Input
              label="CTA Label"
              value={cms.promotionalSection.ctaLabel || ''}
              onChange={(e) =>
                setCms({
                  ...cms,
                  promotionalSection: { ...cms.promotionalSection, ctaLabel: e.target.value },
                })
              }
            />
            <Input
              label="CTA Link"
              value={cms.promotionalSection.ctaLink || ''}
              onChange={(e) =>
                setCms({
                  ...cms,
                  promotionalSection: { ...cms.promotionalSection, ctaLink: e.target.value },
                })
              }
            />
          </div>
        </section>

        {/* Editorial & Newsletter */}
        <section className="bg-white border border-[#DEDAD2] p-6 space-y-4">
          <h2 className="text-lg font-light" style={{ fontFamily: 'var(--font-serif)' }}>
            Editorial & Newsletter
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
            <Input
              label="Editorial Heading"
              value={cms.editorialSection.heading}
              onChange={(e) =>
                setCms({
                  ...cms,
                  editorialSection: { ...cms.editorialSection, heading: e.target.value },
                })
              }
            />
            <div className="space-y-2">
              <Input
                label="Editorial Image URL"
                value={cms.editorialSection.imageUrl || ''}
                onChange={(e) =>
                  setCms({
                    ...cms,
                    editorialSection: { ...cms.editorialSection, imageUrl: e.target.value },
                  })
                }
              />
              <label className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#A88B70] cursor-pointer">
                <Upload size={13} /> Upload Editorial Image
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) =>
                    uploadSingleImage(e.target.files?.[0], (url, publicId) =>
                      setCms({
                        ...cms,
                        editorialSection: {
                          ...cms.editorialSection,
                          imageUrl: url,
                          imagePublicId: publicId,
                        },
                      })
                    )
                  }
                />
              </label>
              {cms.editorialSection.imageUrl && (
                <div className="w-24 aspect-[4/5] bg-[#EEEAE3] overflow-hidden">
                  <SafeImage
                    src={cms.editorialSection.imageUrl}
                    alt="Editorial preview"
                    cloudinaryWidth={300}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium tracking-wider uppercase text-[#77736D] mb-1.5">
              Editorial Copy
            </label>
            <textarea
              rows={3}
              value={cms.editorialSection.body}
              onChange={(e) =>
                setCms({
                  ...cms,
                  editorialSection: { ...cms.editorialSection, body: e.target.value },
                })
              }
              className="w-full px-4 py-3 bg-white border border-[#DEDAD2] text-sm"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Newsletter Heading"
              value={cms.newsletterSection.heading}
              onChange={(e) =>
                setCms({
                  ...cms,
                  newsletterSection: { ...cms.newsletterSection, heading: e.target.value },
                })
              }
            />
            <Input
              label="Newsletter Subheading"
              value={cms.newsletterSection.subheading || ''}
              onChange={(e) =>
                setCms({
                  ...cms,
                  newsletterSection: { ...cms.newsletterSection, subheading: e.target.value },
                })
              }
            />
          </div>
        </section>
      </form>
    </>
  );
};

export default AdminHomepageCMSPage;
