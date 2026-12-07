import { Request, Response } from 'express';
import mongoose from 'mongoose';
import Product from '../models/Product.model';
import Category from '../models/Category.model';
import Collection from '../models/Collection.model';
import InventoryLog from '../models/InventoryLog.model';
import MediaAsset from '../models/MediaAsset.model';
import { getReferencedPublicIds } from './media.controller';
import { ApiError } from '../utils/ApiError';
import { ApiResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { PAGINATION } from '../constants';
import { uploadImageBuffer, deleteCloudinaryImage } from '../config/cloudinary';

const syncDerivedArrays = (body: Record<string, unknown>) => {
  const variants = body.variants as Array<{ size: string; color: string }> | undefined;
  if (Array.isArray(variants) && variants.length > 0) {
    body.sizes = Array.from(new Set(variants.map((v) => v.size)));
    body.colors = Array.from(new Set(variants.map((v) => v.color)));
  }
  const images = body.images as Array<{ url: string; publicId: string }> | undefined;
  const mainImage = body.mainImage as { url?: string; publicId?: string } | undefined;
  if (Array.isArray(images) && images.length > 0 && (!mainImage || !mainImage.url)) {
    body.mainImage = { url: images[0].url, publicId: images[0].publicId || '' };
  }
};

// ─── PUBLIC ENDPOINTS ─────────────────────────────────────────────────────────

export const getPublicProducts = asyncHandler(async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');

  const page = Math.max(1, Number(req.query.page) || PAGINATION.DEFAULT_PAGE);
  const limit = Math.min(
    PAGINATION.MAX_LIMIT,
    Math.max(1, Number(req.query.limit) || PAGINATION.DEFAULT_LIMIT)
  );
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {
    isPublished: true,
    isActive: true,
  };

  if (req.query.gender && ['men', 'women', 'unisex'].includes(String(req.query.gender))) {
    const g = String(req.query.gender);
    filter.gender = g === 'unisex' ? 'unisex' : { $in: [g, 'unisex'] };
  }

  if (req.query.category) {
    const catParam = String(req.query.category);
    if (mongoose.Types.ObjectId.isValid(catParam)) {
      filter.category = catParam;
    } else {
      const catDoc = await Category.findOne({ slug: catParam.toLowerCase(), isActive: true });
      if (catDoc) {
        filter.category = catDoc._id;
      } else {
        res.status(200).json(
          new ApiResponse(
            200,
            { items: [], pagination: { total: 0, page, limit, totalPages: 0 } },
            'Products fetched'
          )
        );
        return;
      }
    }
  }

  if (req.query.collection) {
    const colParam = String(req.query.collection);
    if (mongoose.Types.ObjectId.isValid(colParam)) {
      filter.collections = colParam;
    } else {
      const colDoc = await Collection.findOne({ slug: colParam.toLowerCase(), isActive: true });
      if (colDoc) {
        filter.collections = colDoc._id;
      } else {
        res.status(200).json(
          new ApiResponse(
            200,
            { items: [], pagination: { total: 0, page, limit, totalPages: 0 } },
            'Products fetched'
          )
        );
        return;
      }
    }
  }

  if (req.query.sizes) {
    const sizes = String(req.query.sizes)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (sizes.length > 0) filter.sizes = { $in: sizes };
  }

  if (req.query.colors) {
    const colors = String(req.query.colors)
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean);
    if (colors.length > 0) filter.colors = { $in: colors };
  }

  if (req.query.minPrice || req.query.maxPrice) {
    const priceFilter: Record<string, number> = {};
    if (req.query.minPrice) priceFilter.$gte = Number(req.query.minPrice);
    if (req.query.maxPrice) priceFilter.$lte = Number(req.query.maxPrice);
    filter.price = priceFilter;
  }

  if (req.query.search) {
    const q = String(req.query.search).trim();
    if (q) {
      const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { name: regex },
        { shortDescription: regex },
        { tags: regex },
        { sku: regex },
      ];
    }
  }

  let sortOption: Record<string, 1 | -1> = { createdAt: -1 };
  if (req.query.sort === 'price_asc') sortOption = { price: 1 };
  else if (req.query.sort === 'price_desc') sortOption = { price: -1 };

  const [items, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name slug gender')
      .populate('collections', 'name slug')
      .sort(sortOption)
      .skip(skip)
      .limit(limit),
    Product.countDocuments(filter),
  ]);

  res.status(200).json(
    new ApiResponse(
      200,
      {
        items,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      },
      'Products fetched'
    )
  );
});

export const getFeaturedProducts = asyncHandler(async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  // Strict business rule: maximum 10 featured products on homepage
  const limit = Math.min(10, Math.max(1, Number(req.query.limit) || 10));

  const items = await Product.find({
    isPublished: true,
    isActive: true,
    isFeatured: true,
  })
    .populate('category', 'name slug')
    .sort({ updatedAt: -1, createdAt: -1 })
    .limit(limit);

  res.status(200).json(new ApiResponse(200, { items }, 'Featured products fetched'));
});

export const getNewArrivals = asyncHandler(async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  const limit = Math.min(PAGINATION.MAX_LIMIT, Math.max(1, Number(req.query.limit) || 20));

  const items = await Product.find({
    isPublished: true,
    isActive: true,
  })
    .populate('category', 'name slug')
    .sort({ createdAt: -1 })
    .limit(limit);

  res.status(200).json(new ApiResponse(200, { items }, 'New arrivals fetched'));
});

export const getPublicProductBySlug = asyncHandler(async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  const product = await Product.findOne({
    slug: req.params.slug,
    isPublished: true,
    isActive: true,
  })
    .populate('category', 'name slug gender')
    .populate('collections', 'name slug');

  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  res.status(200).json(new ApiResponse(200, { product }, 'Product fetched'));
});

export const getRelatedProducts = asyncHandler(async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  const product = await Product.findOne({
    _id: req.params.id,
    isPublished: true,
    isActive: true,
  });

  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  const items = await Product.find({
    _id: { $ne: product._id },
    category: product.category,
    isPublished: true,
    isActive: true,
  })
    .populate('category', 'name slug')
    .sort({ createdAt: -1 })
    .limit(4);

  res.status(200).json(new ApiResponse(200, { items }, 'Related products fetched'));
});

// ─── ADMIN ENDPOINTS ──────────────────────────────────────────────────────────

export const adminListProducts = asyncHandler(async (req: Request, res: Response) => {
  const page = Math.max(1, Number(req.query.page) || PAGINATION.DEFAULT_PAGE);
  const limit = Math.min(
    PAGINATION.MAX_LIMIT,
    Math.max(1, Number(req.query.limit) || PAGINATION.DEFAULT_LIMIT)
  );
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {};
  if (req.query.includeArchived !== 'true') {
    filter.isActive = true;
  }
  if (req.query.published === 'true') filter.isPublished = true;
  if (req.query.published === 'false') filter.isPublished = false;
  if (req.query.featured === 'true') filter.isFeatured = true;
  if (req.query.gender) filter.gender = req.query.gender;
  if (req.query.category) filter.category = req.query.category;

  if (req.query.search) {
    const q = String(req.query.search).trim();
    if (q) {
      const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { sku: regex }, { tags: regex }];
    }
  }

  const [items, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name slug')
      .populate('collections', 'name slug')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Product.countDocuments(filter),
  ]);

  res.status(200).json(
    new ApiResponse(
      200,
      {
        items,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      },
      'Admin products fetched'
    )
  );
});

export const adminGetProduct = asyncHandler(async (req: Request, res: Response) => {
  const product = await Product.findById(req.params.id)
    .populate('category', 'name slug')
    .populate('collections', 'name slug');
  if (!product) throw new ApiError(404, 'Product not found');
  res.status(200).json(new ApiResponse(200, { product }, 'Product fetched'));
});

export const adminCreateProduct = asyncHandler(async (req: Request, res: Response) => {
  const payload = { ...req.body };
  syncDerivedArrays(payload);

  const product = await Product.create(payload);

  // Record initial stock in InventoryLog
  for (const variant of product.variants) {
    if (variant.stock > 0) {
      await InventoryLog.create({
        product: product._id,
        variantSku: variant.sku,
        type: 'stock_in',
        quantity: variant.stock,
        reason: 'Initial product stock',
        performedBy: req.user?._id,
      });
    }
  }

  const populated = await Product.findById(product._id)
    .populate('category', 'name slug')
    .populate('collections', 'name slug');

  res.status(201).json(new ApiResponse(201, { product: populated }, 'Product created'));
});

export const adminUpdateProduct = asyncHandler(async (req: Request, res: Response) => {
  const existing = await Product.findById(req.params.id);
  if (!existing) throw new ApiError(404, 'Product not found');

  const oldPublicIds = new Set<string>();
  if (existing.mainImage?.publicId) oldPublicIds.add(existing.mainImage.publicId);
  for (const img of existing.images || []) {
    if (img.publicId) oldPublicIds.add(img.publicId);
  }

  const payload = { ...req.body };
  syncDerivedArrays(payload);

  const product = await Product.findByIdAndUpdate(
    req.params.id,
    { $set: payload },
    { new: true, runValidators: true }
  )
    .populate('category', 'name slug')
    .populate('collections', 'name slug');

  if (!product) throw new ApiError(404, 'Product not found');

  // Safely delete replaced/removed Cloudinary assets if no longer referenced anywhere
  const newPublicIds = new Set<string>();
  if (product.mainImage?.publicId) newPublicIds.add(product.mainImage.publicId);
  for (const img of product.images || []) {
    if (img.publicId) newPublicIds.add(img.publicId);
  }
  const removedIds = Array.from(oldPublicIds).filter((id) => !newPublicIds.has(id));
  if (removedIds.length > 0) {
    const stillReferenced = await getReferencedPublicIds();
    for (const pubId of removedIds) {
      if (!stillReferenced.has(pubId)) {
        await deleteCloudinaryImage(pubId).catch(() => {});
        await MediaAsset.deleteOne({ publicId: pubId }).catch(() => {});
      }
    }
  }

  res.status(200).json(new ApiResponse(200, { product }, 'Product updated'));
});

export const adminDeleteProduct = asyncHandler(async (req: Request, res: Response) => {
  const hard = req.query.hard === 'true';
  if (hard) {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) throw new ApiError(404, 'Product not found');

    const candidateIds = new Set<string>();
    if (product.mainImage?.publicId) candidateIds.add(product.mainImage.publicId);
    for (const img of product.images || []) {
      if (img.publicId) candidateIds.add(img.publicId);
    }
    if (candidateIds.size > 0) {
      const stillReferenced = await getReferencedPublicIds();
      for (const pubId of candidateIds) {
        if (!stillReferenced.has(pubId)) {
          await deleteCloudinaryImage(pubId).catch(() => {});
          await MediaAsset.deleteOne({ publicId: pubId }).catch(() => {});
        }
      }
    }

    res.status(200).json(new ApiResponse(200, null, 'Product permanently deleted'));
    return;
  }

  const product = await Product.findByIdAndUpdate(
    req.params.id,
    { $set: { isActive: false, isPublished: false } },
    { new: true }
  );
  if (!product) throw new ApiError(404, 'Product not found');
  res.status(200).json(new ApiResponse(200, { product }, 'Product archived'));
});

export const adminTogglePublish = asyncHandler(async (req: Request, res: Response) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');

  product.isPublished =
    typeof req.body.isPublished === 'boolean' ? req.body.isPublished : !product.isPublished;
  await product.save();

  res.status(200).json(
    new ApiResponse(
      200,
      { product },
      product.isPublished ? 'Product published' : 'Product unpublished'
    )
  );
});

export const adminToggleFeature = asyncHandler(async (req: Request, res: Response) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');

  product.isFeatured =
    typeof req.body.isFeatured === 'boolean' ? req.body.isFeatured : !product.isFeatured;
  await product.save();

  res.status(200).json(
    new ApiResponse(
      200,
      { product },
      product.isFeatured ? 'Product featured' : 'Product unfeatured'
    )
  );
});

export const adminUploadRawImages = asyncHandler(async (req: Request, res: Response) => {
  const files = req.files as Express.Multer.File[] | undefined;
  if (!files || files.length === 0) {
    throw new ApiError(400, 'Please select at least one image to upload');
  }

  const uploaded = await Promise.all(
    files.map(async (file) => {
      const resImg = await uploadImageBuffer(file.buffer, 'iraya/products');
      await MediaAsset.create({
        ...resImg,
        folder: 'iraya/products',
        originalFilename: file.originalname,
        uploadedBy: req.user?._id,
      }).catch(() => {});
      return resImg;
    })
  );

  res.status(200).json(new ApiResponse(200, { images: uploaded }, 'Images uploaded'));
});

export const adminUploadProductImages = asyncHandler(async (req: Request, res: Response) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');

  const files = req.files as Express.Multer.File[] | undefined;
  if (!files || files.length === 0) {
    throw new ApiError(400, 'Please select at least one image to upload');
  }

  const uploaded = await Promise.all(
    files.map(async (file) => {
      const resImg = await uploadImageBuffer(file.buffer, 'iraya/products');
      await MediaAsset.create({
        ...resImg,
        folder: 'iraya/products',
        originalFilename: file.originalname,
        uploadedBy: req.user?._id,
      }).catch(() => {});
      return resImg;
    })
  );

  const startOrder = product.images.length;
  uploaded.forEach((img, idx) => {
    product.images.push({
      url: img.url,
      publicId: img.publicId,
      alt: product.name,
      order: startOrder + idx,
    });
  });

  if (!product.mainImage?.url && product.images.length > 0) {
    product.mainImage = {
      url: product.images[0].url,
      publicId: product.images[0].publicId,
    };
  }

  await product.save();
  res.status(200).json(new ApiResponse(200, { product }, 'Product images uploaded'));
});

export const adminDeleteProductImage = asyncHandler(async (req: Request, res: Response) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');

  const publicId = decodeURIComponent(req.params.publicId);
  await deleteCloudinaryImage(publicId);

  product.images = product.images.filter((img) => img.publicId !== publicId);
  if (product.mainImage?.publicId === publicId) {
    product.mainImage =
      product.images.length > 0
        ? { url: product.images[0].url, publicId: product.images[0].publicId }
        : { url: '', publicId: '' };
  }

  await product.save();
  res.status(200).json(new ApiResponse(200, { product }, 'Image deleted'));
});
