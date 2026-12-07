import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { Film, Image as ImageIcon, Trash2, Upload } from 'lucide-react';
import { adminService } from '@/services/adminService';
import type { IMediaAsset } from '@/types';
import { formatBytes, formatDuration } from '@/utils/media';
import { SafeImage } from '@/components/common/MediaElements';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

const AdminMediaLibraryPage: React.FC = () => {
  const [assets, setAssets] = useState<IMediaAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'image' | 'video'>('all');
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [previewAsset, setPreviewAsset] = useState<IMediaAsset | null>(null);

  const loadAssets = async (type: 'all' | 'image' | 'video' = filter) => {
    setLoading(true);
    try {
      const items = await adminService.listMedia(type === 'all' ? undefined : type);
      setAssets(items);
    } catch {
      toast.error('Failed to load media library');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    adminService
      .listMedia(filter === 'all' ? undefined : filter)
      .then((items) => {
        if (active) setAssets(items);
      })
      .catch(() => toast.error('Failed to load media library'))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [filter]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploadProgress(0);
    try {
      await adminService.uploadMediaImages(files, 'iraya/media', setUploadProgress);
      toast.success(`${files.length} image(s) uploaded`);
      loadAssets();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Image upload failed';
      toast.error(msg);
    } finally {
      setUploadProgress(null);
      e.target.value = '';
    }
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadProgress(0);
    try {
      await adminService.uploadMediaVideo(file, 'iraya/videos', setUploadProgress);
      toast.success('Video uploaded');
      loadAssets();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Video upload failed';
      toast.error(msg);
    } finally {
      setUploadProgress(null);
      e.target.value = '';
    }
  };

  const handleDelete = async (asset: IMediaAsset) => {
    if (asset.inUse) {
      toast.error('This asset is currently used by a product or homepage section.');
      return;
    }
    if (!window.confirm('Permanently delete this unused media asset from Cloudinary?')) return;
    try {
      await adminService.deleteMediaAsset(asset._id);
      setAssets((prev) => prev.filter((a) => a._id !== asset._id));
      toast.success('Media asset deleted');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Delete failed';
      toast.error(msg);
    }
  };

  return (
    <>
      <Helmet>
        <title>Media Library — Admin | IRAYA</title>
      </Helmet>

      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-light" style={{ fontFamily: 'var(--font-serif)' }}>
              Media Library
            </h1>
            <p className="text-xs text-[#77736D] mt-1">
              Manage Cloudinary images and videos across products and homepage CMS.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <label className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#242321] text-[#F7F5F0] text-xs tracking-widest uppercase cursor-pointer">
              <Upload size={14} />
              Upload Images
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleImageUpload}
              />
            </label>
            <label className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#242321] bg-white text-[#242321] text-xs tracking-widest uppercase cursor-pointer hover:bg-[#242321] hover:text-[#F7F5F0] transition-colors">
              <Film size={14} />
              Upload Video
              <input
                type="file"
                accept="video/mp4,video/webm"
                className="hidden"
                onChange={handleVideoUpload}
              />
            </label>
          </div>
        </div>

        {uploadProgress !== null && (
          <div className="bg-white border border-[#DEDAD2] p-4">
            <div className="flex justify-between text-xs mb-1.5">
              <span>Uploading to Cloudinary...</span>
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

        <div className="flex gap-2">
          {(['all', 'image', 'video'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFilter(t)}
              className={`px-4 py-2 text-xs uppercase tracking-wider border ${
                filter === t
                  ? 'bg-[#242321] text-[#F7F5F0] border-[#242321]'
                  : 'bg-white text-[#252525] border-[#DEDAD2]'
              }`}
            >
              {t === 'all' ? 'All Media' : `${t}s`}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="py-20 flex justify-center">
            <LoadingSpinner size="lg" />
          </div>
        ) : assets.length === 0 ? (
          <div className="py-16 bg-white border border-[#DEDAD2] text-center text-sm text-[#77736D]">
            No media assets uploaded yet.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {assets.map((asset) => (
              <div
                key={asset._id}
                className="bg-white border border-[#DEDAD2] flex flex-col overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setPreviewAsset(asset)}
                  className="relative aspect-[4/5] bg-[#EEEAE3] overflow-hidden text-left"
                >
                  {asset.resourceType === 'video' ? (
                    <>
                      <SafeImage
                        src={asset.thumbnailUrl}
                        alt={asset.originalFilename || 'Video'}
                        className="w-full h-full object-cover"
                        fallbackText="VIDEO"
                      />
                      <span className="absolute top-2 left-2 bg-[#242321]/85 text-white px-2 py-0.5 text-[10px] uppercase inline-flex items-center gap-1">
                        <Film size={10} /> {formatDuration(asset.duration)}
                      </span>
                    </>
                  ) : (
                    <>
                      <SafeImage
                        src={asset.url}
                        alt={asset.originalFilename || 'Image'}
                        cloudinaryWidth={500}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-2 left-2 bg-[#F7F5F0]/90 text-[#252525] px-2 py-0.5 text-[10px] uppercase inline-flex items-center gap-1">
                        <ImageIcon size={10} /> {asset.format || 'img'}
                      </span>
                    </>
                  )}
                </button>

                <div className="p-3 space-y-2 text-xs">
                  <p className="truncate font-medium text-[#252525]">
                    {asset.originalFilename || asset.publicId}
                  </p>
                  <p className="text-[11px] text-[#77736D]">
                    {asset.width && asset.height ? `${asset.width}×${asset.height}` : '—'} ·{' '}
                    {formatBytes(asset.bytes)}
                  </p>
                  <div className="flex items-center justify-between pt-1">
                    {asset.inUse ? (
                      <Badge variant="accent">In Use</Badge>
                    ) : (
                      <Badge variant="outline">Unused</Badge>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDelete(asset)}
                      disabled={asset.inUse}
                      title={
                        asset.inUse
                          ? 'Referenced by product or CMS'
                          : 'Delete unused asset'
                      }
                      className="text-[#77736D] hover:text-[#C0392B] disabled:opacity-30"
                      aria-label="Delete asset"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        isOpen={Boolean(previewAsset)}
        onClose={() => setPreviewAsset(null)}
        title={previewAsset?.originalFilename || 'Media Preview'}
      >
        {previewAsset && (
          <div className="space-y-4">
            {previewAsset.resourceType === 'video' ? (
              <video
                src={previewAsset.url}
                poster={previewAsset.thumbnailUrl}
                controls
                className="w-full max-h-80 bg-black"
              />
            ) : (
              <SafeImage
                src={previewAsset.url}
                alt={previewAsset.originalFilename || 'Preview'}
                className="w-full max-h-80 object-contain bg-[#EEEAE3]"
              />
            )}
            <div className="text-xs text-[#77736D] space-y-1 break-all">
              <p>
                <strong>URL:</strong> {previewAsset.url}
              </p>
              <p>
                <strong>Public ID:</strong> {previewAsset.publicId}
              </p>
              <p>
                <strong>Uploaded:</strong>{' '}
                {new Date(previewAsset.createdAt).toLocaleString()}
              </p>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
};

export default AdminMediaLibraryPage;
