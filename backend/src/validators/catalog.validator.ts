import { z } from 'zod';

const imageSchema = z.object({
  url: z.string().url('Image URL must be valid').or(z.literal('')),
  publicId: z.string().default(''),
  alt: z.string().optional(),
  order: z.number().int().min(0).default(0),
});

const variantSchema = z.object({
  size: z.string().trim().min(1, 'Size is required'),
  color: z.string().trim().min(1, 'Color is required'),
  colorHex: z.string().trim().optional(),
  sku: z.string().trim().min(1, 'Variant SKU is required').toUpperCase(),
  stock: z.number().int().min(0).default(0),
  reserved: z.number().int().min(0).default(0),
  sold: z.number().int().min(0).default(0),
  lowStockThreshold: z.number().int().min(0).default(5),
  isAvailable: z.boolean().default(true),
});

export const productSchema = z.object({
  name: z.string().trim().min(2, 'Product name is required').max(160),
  sku: z.string().trim().min(2, 'SKU is required').max(60).toUpperCase(),
  description: z.string().optional().default(''),
  shortDescription: z.string().max(400).optional().default(''),
  gender: z.enum(['men', 'women', 'unisex']),
  category: z.string().min(1, 'Category is required'),
  collections: z.array(z.string()).optional().default([]),
  subcategory: z.string().optional(),
  price: z.number().min(0, 'Price must be non-negative'),
  originalPrice: z.number().min(0).optional(),
  images: z.array(imageSchema).optional().default([]),
  mainImage: z
    .object({
      url: z.string().default(''),
      publicId: z.string().default(''),
    })
    .optional(),
  variants: z.array(variantSchema).min(1, 'At least one product variant is required'),
  sizes: z.array(z.string()).optional(),
  colors: z.array(z.string()).optional(),
  isFeatured: z.boolean().optional().default(false),
  isPublished: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
  tags: z.array(z.string()).optional().default([]),
  material: z.string().optional(),
  careInstructions: z.string().optional(),
  seo: z
    .object({
      title: z.string().optional(),
      description: z.string().optional(),
      keywords: z.array(z.string()).optional().default([]),
    })
    .optional(),
});

export const productUpdateSchema = productSchema.partial();

export const categorySchema = z.object({
  name: z.string().trim().min(2, 'Category name is required').max(80),
  gender: z.enum(['men', 'women', 'unisex', 'all']).default('all'),
  parent: z.string().nullable().optional(),
  description: z.string().optional(),
  image: z
    .object({
      url: z.string().default(''),
      publicId: z.string().default(''),
    })
    .optional(),
  isActive: z.boolean().optional().default(true),
  sortOrder: z.number().int().optional().default(0),
});

export const collectionSchema = z.object({
  name: z.string().trim().min(2, 'Collection name is required').max(80),
  description: z.string().optional(),
  gender: z.enum(['men', 'women', 'unisex', 'all']).default('all'),
  image: z
    .object({
      url: z.string().default(''),
      publicId: z.string().default(''),
    })
    .optional(),
  isFeatured: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
  sortOrder: z.number().int().optional().default(0),
  seo: z
    .object({
      title: z.string().optional(),
      description: z.string().optional(),
    })
    .optional(),
});

export const stockAdjustSchema = z.object({
  productId: z.string().min(1),
  variantSku: z.string().min(1),
  delta: z.number().int().refine((n) => n !== 0, 'Adjustment delta cannot be 0'),
  type: z.enum(['stock_in', 'stock_out', 'adjustment']).default('adjustment'),
  reason: z.string().trim().min(2, 'Reason is required').max(200),
});

export const couponSchema = z.object({
  code: z.string().trim().min(2).max(30).toUpperCase(),
  type: z.enum(['percentage', 'fixed']),
  value: z.number().min(0),
  minOrderAmount: z.number().min(0).optional().default(0),
  maxDiscount: z.number().min(0).optional(),
  usageLimit: z.number().int().min(1).optional(),
  userUsageLimit: z.number().int().min(1).optional().default(1),
  expiresAt: z.string().datetime().optional().nullable(),
  isActive: z.boolean().optional().default(true),
  description: z.string().optional(),
});
