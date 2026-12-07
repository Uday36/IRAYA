import { Request, Response } from 'express';
import Category from '../models/Category.model';
import { ApiError } from '../utils/ApiError';
import { ApiResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';

export const getPublicCategories = asyncHandler(async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  const filter: Record<string, unknown> = { isActive: true };
  if (req.query.gender && ['men', 'women', 'unisex', 'all'].includes(String(req.query.gender))) {
    filter.gender = { $in: [String(req.query.gender), 'all'] };
  }
  const items = await Category.find(filter).sort({ sortOrder: 1, name: 1 });
  res.status(200).json(new ApiResponse(200, { items }, 'Categories fetched'));
});

export const getPublicCategoryBySlug = asyncHandler(async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  const category = await Category.findOne({ slug: req.params.slug, isActive: true });
  if (!category) throw new ApiError(404, 'Category not found');
  res.status(200).json(new ApiResponse(200, { category }, 'Category fetched'));
});

export const adminListCategories = asyncHandler(async (_req: Request, res: Response) => {
  const items = await Category.find().sort({ sortOrder: 1, name: 1 });
  res.status(200).json(new ApiResponse(200, { items }, 'All categories fetched'));
});

export const adminCreateCategory = asyncHandler(async (req: Request, res: Response) => {
  const category = await Category.create(req.body);
  res.status(201).json(new ApiResponse(201, { category }, 'Category created'));
});

export const adminUpdateCategory = asyncHandler(async (req: Request, res: Response) => {
  const category = await Category.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true, runValidators: true }
  );
  if (!category) throw new ApiError(404, 'Category not found');
  res.status(200).json(new ApiResponse(200, { category }, 'Category updated'));
});

export const adminDeleteCategory = asyncHandler(async (req: Request, res: Response) => {
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) throw new ApiError(404, 'Category not found');
  res.status(200).json(new ApiResponse(200, null, 'Category deleted'));
});
