import { Request, Response } from 'express';
import Product from '../models/Product.model';
import Order from '../models/Order.model';
import User from '../models/User.model';
import Coupon from '../models/Coupon.model';
import InventoryLog from '../models/InventoryLog.model';
import { ApiError } from '../utils/ApiError';
import { ApiResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { ORDER_STATUS, PAYMENT_STATUS, PAGINATION } from '../constants';

// ─── DASHBOARD ────────────────────────────────────────────────────────────────

export const getDashboardSummary = asyncHandler(async (_req: Request, res: Response) => {
  const [totalProducts, publishedProducts, totalCustomers, totalOrders, revenueAgg, recentOrders, lowStockProducts] =
    await Promise.all([
      Product.countDocuments({ isActive: true }),
      Product.countDocuments({ isActive: true, isPublished: true }),
      User.countDocuments({ role: 'customer' }),
      Order.countDocuments(),
      Order.aggregate([
        { $match: { paymentStatus: PAYMENT_STATUS.PAID } },
        { $group: { _id: null, total: { $sum: '$total' } } },
      ]),
      Order.find().sort({ createdAt: -1 }).limit(5).populate('user', 'name email'),
      Product.find({
        isActive: true,
        variants: {
          $elemMatch: {
            $expr: { $lte: ['$stock', '$lowStockThreshold'] },
          },
        },
      })
        .select('name sku mainImage variants')
        .limit(10),
    ]);

  const totalRevenue = revenueAgg[0]?.total || 0;

  res.status(200).json(
    new ApiResponse(
      200,
      {
        totalProducts,
        publishedProducts,
        totalCustomers,
        totalOrders,
        totalRevenue,
        recentOrders,
        lowStockProducts,
      },
      'Dashboard summary fetched'
    )
  );
});

// ─── INVENTORY ────────────────────────────────────────────────────────────────

export const getInventoryLogs = asyncHandler(async (req: Request, res: Response) => {
  const page = Math.max(1, Number(req.query.page) || PAGINATION.DEFAULT_PAGE);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
  const filter: Record<string, unknown> = {};
  if (req.query.product) filter.product = req.query.product;
  if (req.query.variantSku) filter.variantSku = req.query.variantSku;
  if (req.query.type) filter.type = req.query.type;

  const [items, total] = await Promise.all([
    InventoryLog.find(filter)
      .populate('product', 'name sku')
      .populate('performedBy', 'name email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    InventoryLog.countDocuments(filter),
  ]);

  res.status(200).json(
    new ApiResponse(
      200,
      { items, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } },
      'Inventory logs fetched'
    )
  );
});

export const adjustInventory = asyncHandler(async (req: Request, res: Response) => {
  const { productId, variantSku, delta, type, reason } = req.body;

  const product = await Product.findById(productId);
  if (!product) throw new ApiError(404, 'Product not found');

  const variant = product.variants.find((v) => v.sku === variantSku);
  if (!variant) throw new ApiError(404, `Variant SKU ${variantSku} not found`);

  const nextStock = variant.stock + Number(delta);
  if (nextStock < 0) {
    throw new ApiError(400, 'Stock cannot become negative');
  }

  variant.stock = nextStock;
  variant.isAvailable = nextStock - variant.reserved > 0;
  await product.save();

  const log = await InventoryLog.create({
    product: product._id,
    variantSku,
    type,
    quantity: Number(delta),
    reason,
    performedBy: req.user?._id,
  });

  res.status(200).json(new ApiResponse(200, { product, log }, 'Inventory adjusted'));
});

export const getLowStockProducts = asyncHandler(async (_req: Request, res: Response) => {
  const products = await Product.find({ isActive: true }).select(
    'name sku slug mainImage variants isPublished'
  );
  const lowStock = products.filter((p) =>
    p.variants.some((v) => v.stock - v.reserved <= (v.lowStockThreshold ?? 5))
  );
  res.status(200).json(new ApiResponse(200, { items: lowStock }, 'Low-stock products fetched'));
});

// ─── ORDERS (ADMIN) ───────────────────────────────────────────────────────────

export const adminListOrders = asyncHandler(async (req: Request, res: Response) => {
  const page = Math.max(1, Number(req.query.page) || PAGINATION.DEFAULT_PAGE);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
  const filter: Record<string, unknown> = {};
  if (req.query.status) filter.fulfillmentStatus = req.query.status;
  if (req.query.paymentStatus) filter.paymentStatus = req.query.paymentStatus;
  if (req.query.search) {
    const regex = new RegExp(String(req.query.search).trim(), 'i');
    filter.$or = [{ orderNumber: regex }, { 'shippingAddress.name': regex }];
  }

  const [items, total] = await Promise.all([
    Order.find(filter)
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Order.countDocuments(filter),
  ]);

  res.status(200).json(
    new ApiResponse(
      200,
      { items, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } },
      'Orders fetched'
    )
  );
});

export const adminGetOrder = asyncHandler(async (req: Request, res: Response) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email phone');
  if (!order) throw new ApiError(404, 'Order not found');
  res.status(200).json(new ApiResponse(200, { order }, 'Order fetched'));
});

export const adminUpdateOrderStatus = asyncHandler(async (req: Request, res: Response) => {
  const { status, note } = req.body;
  if (!Object.values(ORDER_STATUS).includes(status)) {
    throw new ApiError(400, 'Invalid fulfillment status');
  }

  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');

  order.fulfillmentStatus = status;
  order.statusHistory.push({
    status,
    timestamp: new Date(),
    note,
    updatedBy: req.user?._id as unknown as typeof order.user,
  });

  if (status === ORDER_STATUS.DELIVERED && order.shipping) {
    order.shipping.deliveryDate = order.shipping.deliveryDate || new Date();
  }

  await order.save();
  res.status(200).json(new ApiResponse(200, { order }, 'Order status updated'));
});

export const adminUpdateShipping = asyncHandler(async (req: Request, res: Response) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');

  order.shipping = {
    ...order.shipping,
    ...req.body,
  };
  await order.save();
  res.status(200).json(new ApiResponse(200, { order }, 'Shipping details updated'));
});

export const adminMarkCodCollected = asyncHandler(async (req: Request, res: Response) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');
  if (order.paymentMethod !== 'cod') {
    throw new ApiError(400, 'Only COD orders can be marked as COD collected');
  }

  order.codCollected = true;
  order.paymentStatus = PAYMENT_STATUS.PAID;
  await order.save();
  res.status(200).json(new ApiResponse(200, { order }, 'COD payment marked as collected'));
});

// ─── COUPONS ──────────────────────────────────────────────────────────────────

export const adminListCoupons = asyncHandler(async (_req: Request, res: Response) => {
  const items = await Coupon.find().sort({ createdAt: -1 });
  res.status(200).json(new ApiResponse(200, { items }, 'Coupons fetched'));
});

export const adminCreateCoupon = asyncHandler(async (req: Request, res: Response) => {
  const coupon = await Coupon.create(req.body);
  res.status(201).json(new ApiResponse(201, { coupon }, 'Coupon created'));
});

export const adminUpdateCoupon = asyncHandler(async (req: Request, res: Response) => {
  const coupon = await Coupon.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true, runValidators: true }
  );
  if (!coupon) throw new ApiError(404, 'Coupon not found');
  res.status(200).json(new ApiResponse(200, { coupon }, 'Coupon updated'));
});

export const adminDeleteCoupon = asyncHandler(async (req: Request, res: Response) => {
  const coupon = await Coupon.findByIdAndDelete(req.params.id);
  if (!coupon) throw new ApiError(404, 'Coupon not found');
  res.status(200).json(new ApiResponse(200, null, 'Coupon deleted'));
});

export const adminToggleCoupon = asyncHandler(async (req: Request, res: Response) => {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) throw new ApiError(404, 'Coupon not found');
  coupon.isActive = !coupon.isActive;
  await coupon.save();
  res.status(200).json(new ApiResponse(200, { coupon }, 'Coupon toggled'));
});

// ─── CUSTOMERS ────────────────────────────────────────────────────────────────

export const adminListCustomers = asyncHandler(async (req: Request, res: Response) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
  const filter: Record<string, unknown> = { role: 'customer' };
  if (req.query.search) {
    const regex = new RegExp(String(req.query.search).trim(), 'i');
    filter.$or = [{ name: regex }, { email: regex }];
  }

  const [items, total] = await Promise.all([
    User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    User.countDocuments(filter),
  ]);

  res.status(200).json(
    new ApiResponse(
      200,
      { items, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } },
      'Customers fetched'
    )
  );
});

export const adminToggleCustomerStatus = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.findById(req.params.id).select('-password');
  if (!user) throw new ApiError(404, 'Customer not found');
  user.isActive = !user.isActive;
  await user.save();
  res.status(200).json(new ApiResponse(200, { user }, 'Customer status updated'));
});
