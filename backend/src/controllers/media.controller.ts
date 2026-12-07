import { Request, Response } from 'express';
import MediaAsset from '../models/MediaAsset.model';
import Product from '../models/Product.model';
import StoreSettings from '../models/StoreSettings.model';
import {
  deleteCloudinaryAsset,
  uploadImageBuffer,
  uploadVideoBuffer,
} from '../config/cloudinary';
import { ApiError } from '../utils/ApiError';
import { ApiResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { PAGINATION } from '../constants';

export const getReferencedPublicIds = async (): Promise<Set<string>> => {
  const [products, settings] = await Promise.all([
    Product.find({ isActive: true }).select('images.publicId mainImage.publicId'),
    StoreSettings.findOne({ singletonKey: 'default' }),
  ]);

  const used = new Set<string>();
  for (const p of products) {
    if (p.mainImage?.publicId) used.add(p.mainImage.publicId);
    for (const img of p.images || []) {
      if (img.publicId) used.add(img.publicId);
    }
  }

  if (settings?.homepage) {
    const h = settings.homepage;
    const cmsIds = [
      h.hero?.desktopImagePublicId,
      h.hero?.mobileImagePublicId,
      h.hero?.videoPublicId,
      h.promotionalSection?.imagePublicId,
      h.promotionalSection?.videoPublicId,
      h.editorialSection?.imagePublicId,
      ...(h.categoryShowcase || []).map((c) => c.imagePublicId),
    ];
    for (const id of cmsIds) {
      if (id) used.add(id);
    }
  }

  return used;
};

export const listMediaAssets = asyncHandler(async (req: Request, res: Response) => {
  const page = Math.max(1, Number(req.query.page) || PAGINATION.DEFAULT_PAGE);
  const limit = Math.min(60, Math.max(1, Number(req.query.limit) || 24));
  const filter: Record<string, unknown> = {};
  if (req.query.resourceType && ['image', 'video'].includes(String(req.query.resourceType))) {
    filter.resourceType = req.query.resourceType;
  }

  const [assets, total, usedIds] = await Promise.all([
    MediaAsset.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    MediaAsset.countDocuments(filter),
    getReferencedPublicIds(),
  ]);

  const items = assets.map((a) => ({
    ...a.toObject(),
    inUse: usedIds.has(a.publicId),
  }));

  res.status(200).json(
    new ApiResponse(
      200,
      { items, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } },
      'Media library fetched'
    )
  );
});

export const uploadMediaImages = asyncHandler(async (req: Request, res: Response) => {
  const files = req.files as Express.Multer.File[] | undefined;
  if (!files || files.length === 0) {
    throw new ApiError(400, 'Please select at least one image to upload');
  }
  const folder = String(req.body?.folder || 'iraya/media');

  const assets = await Promise.all(
    files.map(async (file) => {
      const uploaded = await uploadImageBuffer(file.buffer, folder);
      return MediaAsset.create({
        ...uploaded,
        folder,
        originalFilename: file.originalname,
        uploadedBy: req.user?._id,
      });
    })
  );

  res.status(201).json(new ApiResponse(201, { assets }, 'Images uploaded'));
});

export const uploadMediaVideo = asyncHandler(async (req: Request, res: Response) => {
  const file = req.file;
  if (!file) {
    throw new ApiError(400, 'Please select a video file (MP4 or WEBM)');
  }
  const folder = String(req.body?.folder || 'iraya/videos');
  const uploaded = await uploadVideoBuffer(file.buffer, folder);

  const asset = await MediaAsset.create({
    ...uploaded,
    folder,
    originalFilename: file.originalname,
    uploadedBy: req.user?._id,
  });

  res.status(201).json(new ApiResponse(201, { asset }, 'Video uploaded'));
});

export const deleteMediaAsset = asyncHandler(async (req: Request, res: Response) => {
  const asset = await MediaAsset.findById(req.params.id);
  if (!asset) throw new ApiError(404, 'Media asset not found');

  const usedIds = await getReferencedPublicIds();
  if (usedIds.has(asset.publicId)) {
    throw new ApiError(
      409,
      'Cannot delete media asset because it is currently used by a product or homepage section.'
    );
  }

  await deleteCloudinaryAsset(asset.publicId, asset.resourceType);
  await asset.deleteOne();

  res.status(200).json(new ApiResponse(200, null, 'Media asset deleted'));
});
