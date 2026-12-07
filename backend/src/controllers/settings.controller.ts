import { Request, Response } from 'express';
import StoreSettings from '../models/StoreSettings.model';
import MediaAsset from '../models/MediaAsset.model';
import { ApiResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { uploadImageBuffer } from '../config/cloudinary';
import { ApiError } from '../utils/ApiError';

const getOrCreateSettings = async () => {
  let settings = await StoreSettings.findOne({ singletonKey: 'default' });
  if (!settings) {
    settings = await StoreSettings.create({ singletonKey: 'default' });
  }
  return settings;
};

export const getPublicSettings = asyncHandler(async (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  const settings = await getOrCreateSettings();

  const publicData = {
    announcementBar: settings.announcementBar,
    homepage: settings.homepage,
    socialLinks: settings.socialLinks,
    currency: settings.currency,
    currencySymbol: settings.currencySymbol,
    freeShippingAbove: settings.freeShippingAbove,
    metaTitle: settings.metaTitle,
    metaDescription: settings.metaDescription,
  };

  res.status(200).json(new ApiResponse(200, publicData, 'Storefront settings fetched'));
});

export const getAdminSettings = asyncHandler(async (_req: Request, res: Response) => {
  const settings = await getOrCreateSettings();
  res.status(200).json(new ApiResponse(200, settings, 'Admin settings fetched'));
});

export const updateAdminSettings = asyncHandler(async (req: Request, res: Response) => {
  const update = { ...req.body };
  delete update._id;
  delete update.singletonKey;

  const settings = await StoreSettings.findOneAndUpdate(
    { singletonKey: 'default' },
    { $set: update },
    { new: true, upsert: true, runValidators: true }
  );

  res.status(200).json(new ApiResponse(200, settings, 'Store settings updated'));
});

export const updateHomepageCMS = asyncHandler(async (req: Request, res: Response) => {
  const settings = await StoreSettings.findOneAndUpdate(
    { singletonKey: 'default' },
    { $set: { homepage: req.body } },
    { new: true, upsert: true, runValidators: true }
  );

  res.status(200).json(new ApiResponse(200, settings, 'Homepage CMS updated'));
});

export const updateAnnouncementBar = asyncHandler(async (req: Request, res: Response) => {
  const settings = await StoreSettings.findOneAndUpdate(
    { singletonKey: 'default' },
    { $set: { announcementBar: req.body } },
    { new: true, upsert: true, runValidators: true }
  );

  res.status(200).json(new ApiResponse(200, settings, 'Announcement bar updated'));
});

export const uploadCmsImage = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) {
    throw new ApiError(400, 'No image file provided');
  }
  const uploaded = await uploadImageBuffer(req.file.buffer, 'iraya/cms');
  await MediaAsset.create({
    ...uploaded,
    folder: 'iraya/cms',
    originalFilename: req.file.originalname,
    uploadedBy: req.user?._id,
  }).catch(() => {});
  res.status(200).json(new ApiResponse(200, uploaded, 'CMS image uploaded'));
});
