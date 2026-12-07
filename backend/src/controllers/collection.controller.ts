import { Request, Response } from 'express';
import Collection from '../models/Collection.model';
import { ApiError } from '../utils/ApiError';
import { ApiResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';

export const getPublicCollections = asyncHandler(async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  const filter: Record<string, unknown> = { isActive: true };
  if (req.query.featured === 'true') filter.isFeatured = true;
  if (req.query.gender) filter.gender = { $in: [String(req.query.gender), 'all'] };
  const items = await Collection.find(filter).sort({ sortOrder: 1, createdAt: -1 });
  res.status(200).json(new ApiResponse(200, { items }, 'Collections fetched'));
});

export const getPublicCollectionBySlug = asyncHandler(async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  const collection = await Collection.findOne({ slug: req.params.slug, isActive: true });
  if (!collection) throw new ApiError(404, 'Collection not found');
  res.status(200).json(new ApiResponse(200, { collection }, 'Collection fetched'));
});

export const adminListCollections = asyncHandler(async (_req: Request, res: Response) => {
  const items = await Collection.find().sort({ sortOrder: 1, createdAt: -1 });
  res.status(200).json(new ApiResponse(200, { items }, 'All collections fetched'));
});

export const adminCreateCollection = asyncHandler(async (req: Request, res: Response) => {
  const collection = await Collection.create(req.body);
  res.status(201).json(new ApiResponse(201, { collection }, 'Collection created'));
});

export const adminUpdateCollection = asyncHandler(async (req: Request, res: Response) => {
  const collection = await Collection.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true, runValidators: true }
  );
  if (!collection) throw new ApiError(404, 'Collection not found');
  res.status(200).json(new ApiResponse(200, { collection }, 'Collection updated'));
});

export const adminDeleteCollection = asyncHandler(async (req: Request, res: Response) => {
  const collection = await Collection.findByIdAndDelete(req.params.id);
  if (!collection) throw new ApiError(404, 'Collection not found');
  res.status(200).json(new ApiResponse(200, null, 'Collection deleted'));
});
