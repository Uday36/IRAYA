import { Request, Response } from 'express';
import mongoose from 'mongoose';
import Wishlist from '../models/Wishlist.model';
import Cart from '../models/Cart.model';
import Product from '../models/Product.model';
import Order from '../models/Order.model';
import Coupon from '../models/Coupon.model';
import InventoryLog from '../models/InventoryLog.model';
import { ApiError } from '../utils/ApiError';
import { ApiResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { ORDER_STATUS, PAYMENT_METHOD, PAYMENT_STATUS } from '../constants';

// ─── WISHLIST ─────────────────────────────────────────────────────────────────

export const getWishlist = asyncHandler(async (req: Request, res: Response) => {
  let wishlist = await Wishlist.findOne({ user: req.user?._id }).populate({
    path: 'products.product',
    match: { isPublished: true, isActive: true },
  });

  if (!wishlist) {
    wishlist = await Wishlist.create({ user: req.user?._id, products: [] });
  }

  const items = wishlist.products.filter((p) => Boolean(p.product));
  res.status(200).json(new ApiResponse(200, { items }, 'Wishlist fetched'));
});

export const toggleWishlist = asyncHandler(async (req: Request, res: Response) => {
  const { productId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    throw new ApiError(400, 'Invalid product ID');
  }

  const product = await Product.findOne({
    _id: productId,
    isPublished: true,
    isActive: true,
  });
  if (!product) throw new ApiError(404, 'Product not found');

  let wishlist = await Wishlist.findOne({ user: req.user?._id });
  if (!wishlist) {
    wishlist = await Wishlist.create({ user: req.user?._id, products: [] });
  }

  const existsIdx = wishlist.products.findIndex(
    (item) => String(item.product) === productId
  );

  let added = false;
  if (existsIdx > -1) {
    wishlist.products.splice(existsIdx, 1);
  } else {
    wishlist.products.push({ product: product._id, addedAt: new Date() });
    added = true;
  }

  await wishlist.save();
  res.status(200).json(
    new ApiResponse(
      200,
      { added, productIds: wishlist.products.map((p) => String(p.product)) },
      added ? 'Added to wishlist' : 'Removed from wishlist'
    )
  );
});

export const clearWishlist = asyncHandler(async (req: Request, res: Response) => {
  await Wishlist.findOneAndUpdate(
    { user: req.user?._id },
    { $set: { products: [] } },
    { upsert: true }
  );
  res.status(200).json(new ApiResponse(200, { productIds: [] }, 'Wishlist cleared'));
});

// ─── CART (SERVER-PRICE VERIFIED) ─────────────────────────────────────────────

export const getCart = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user?._id) {
    res.status(200).json(new ApiResponse(200, { items: [] }, 'Guest cart'));
    return;
  }
  const cart = await Cart.findOne({ user: req.user._id });
  res.status(200).json(new ApiResponse(200, { items: cart?.items || [] }, 'Cart fetched'));
});

export const syncCart = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user?._id) {
    throw new ApiError(401, 'Authentication required');
  }
  const incoming = Array.isArray(req.body.items) ? req.body.items : [];
  const verifiedItems = [];

  for (const item of incoming) {
    const product = await Product.findOne({
      _id: item.product,
      isPublished: true,
      isActive: true,
    });
    if (!product) continue;

    const variant = product.variants.find((v) => v.sku === item.variantSku);
    if (!variant) continue;

    const available = Math.max(0, variant.stock - variant.reserved);
    if (available <= 0) continue;

    const qty = Math.min(available, Math.max(1, Number(item.quantity) || 1));
    verifiedItems.push({
      product: product._id,
      variantSku: variant.sku,
      size: variant.size,
      color: variant.color,
      quantity: qty,
      price: product.price, // Never trust client price
      productName: product.name,
      productImage: product.mainImage?.url || product.images?.[0]?.url || '',
    });
  }

  const cart = await Cart.findOneAndUpdate(
    { user: req.user._id },
    { $set: { items: verifiedItems, expiresAt: new Date(Date.now() + 90 * 86400000) } },
    { new: true, upsert: true }
  );

  res.status(200).json(new ApiResponse(200, { items: cart.items }, 'Cart synchronized'));
});

// ─── CUSTOMER ORDERS ──────────────────────────────────────────────────────────

export const createOrder = asyncHandler(async (req: Request, res: Response) => {
  const { items, shippingAddress, paymentMethod, couponCode } = req.body;
  if (!Array.isArray(items) || items.length === 0) {
    throw new ApiError(400, 'Order must contain at least one item');
  }
  if (![PAYMENT_METHOD.COD, PAYMENT_METHOD.RAZORPAY].includes(paymentMethod)) {
    throw new ApiError(400, 'Invalid payment method');
  }

  let subtotal = 0;
  const orderItems = [];

  for (const item of items) {
    const qty = Math.max(1, Number(item.quantity) || 1);
    // Atomic stock check & reservation
    const product = await Product.findOneAndUpdate(
      {
        _id: item.product,
        isPublished: true,
        isActive: true,
        variants: {
          $elemMatch: {
            sku: item.variantSku,
            $expr: { $gte: [{ $subtract: ['$stock', '$reserved'] }, qty] },
          },
        },
      },
      {
        $inc: { 'variants.$.reserved': qty },
      },
      { new: true }
    );

    if (!product) {
      throw new ApiError(400, `Insufficient stock or unavailable product for SKU ${item.variantSku}`);
    }

    const variant = product.variants.find((v) => v.sku === item.variantSku)!;
    const unitPrice = product.price;
    const totalPrice = unitPrice * qty;
    subtotal += totalPrice;

    orderItems.push({
      product: product._id,
      productName: product.name,
      productImage: product.mainImage?.url || product.images?.[0]?.url || '',
      variantSku: variant.sku,
      size: variant.size,
      color: variant.color,
      quantity: qty,
      price: unitPrice,
      totalPrice,
    });

    await InventoryLog.create({
      product: product._id,
      variantSku: variant.sku,
      type: 'reserved',
      quantity: qty,
      reason: 'Order placed',
      performedBy: req.user?._id,
    });
  }

  let discount = 0;
  let appliedCoupon: { code: string; discount: number } | undefined;
  if (couponCode) {
    const coupon = await Coupon.findOne({ code: String(couponCode).toUpperCase() });
    if (coupon) {
      const check = await coupon.isValid(subtotal, String(req.user?._id || ''));
      if (!check.valid) throw new ApiError(400, check.reason || 'Invalid coupon');
      discount =
        coupon.type === 'percentage'
          ? Math.min(
              coupon.maxDiscount ?? Infinity,
              Math.round((subtotal * coupon.value) / 100)
            )
          : Math.min(subtotal, coupon.value);
      appliedCoupon = { code: coupon.code, discount };
      coupon.usedCount += 1;
      await coupon.save();
    }
  }

  const shippingCost = 0;
  const total = Math.max(0, subtotal + shippingCost - discount);

  const initialFulfillment =
    paymentMethod === PAYMENT_METHOD.COD
      ? ORDER_STATUS.CONFIRMED
      : ORDER_STATUS.PENDING_PAYMENT;

  const order = await Order.create({
    user: req.user?._id,
    items: orderItems,
    shippingAddress,
    paymentMethod,
    paymentStatus:
      paymentMethod === PAYMENT_METHOD.COD
        ? PAYMENT_STATUS.COD_PENDING
        : PAYMENT_STATUS.PENDING,
    fulfillmentStatus: initialFulfillment,
    subtotal,
    shippingCost,
    discount,
    total,
    coupon: appliedCoupon,
    statusHistory: [
      {
        status: initialFulfillment,
        timestamp: new Date(),
        note: 'Order created',
        updatedBy: req.user?._id,
      },
    ],
  });

  if (req.user?._id) {
    await Cart.findOneAndUpdate({ user: req.user._id }, { $set: { items: [] } });
  }

  res.status(201).json(new ApiResponse(201, { order }, 'Order placed successfully'));
});

export const getMyOrders = asyncHandler(async (req: Request, res: Response) => {
  const orders = await Order.find({ user: req.user?._id }).sort({ createdAt: -1 });
  res.status(200).json(new ApiResponse(200, { items: orders }, 'Orders fetched'));
});

export const getMyOrderByNumber = asyncHandler(async (req: Request, res: Response) => {
  const order = await Order.findOne({
    orderNumber: req.params.orderNumber,
    user: req.user?._id,
  });
  if (!order) throw new ApiError(404, 'Order not found');
  res.status(200).json(new ApiResponse(200, { order }, 'Order fetched'));
});

export const cancelMyOrder = asyncHandler(async (req: Request, res: Response) => {
  const order = await Order.findOne({
    orderNumber: req.params.orderNumber,
    user: req.user?._id,
  });
  if (!order) throw new ApiError(404, 'Order not found');

  const cancellable: string[] = [
    ORDER_STATUS.PENDING_PAYMENT,
    ORDER_STATUS.CONFIRMED,
    ORDER_STATUS.PROCESSING,
  ];
  if (!cancellable.includes(order.fulfillmentStatus)) {
    throw new ApiError(400, 'Order can no longer be cancelled');
  }

  for (const item of order.items) {
    await Product.findOneAndUpdate(
      { _id: item.product, 'variants.sku': item.variantSku },
      { $inc: { 'variants.$.reserved': -item.quantity } }
    );
    await InventoryLog.create({
      product: item.product,
      variantSku: item.variantSku,
      type: 'cancelled',
      quantity: item.quantity,
      reason: `Order ${order.orderNumber} cancelled`,
      reference: String(order._id),
      performedBy: req.user?._id,
    });
  }

  order.fulfillmentStatus = ORDER_STATUS.CANCELLED;
  order.cancellationReason = req.body.reason || 'Cancelled by customer';
  order.statusHistory.push({
    status: ORDER_STATUS.CANCELLED,
    timestamp: new Date(),
    note: order.cancellationReason,
    updatedBy: req.user?._id as unknown as typeof order.user,
  });
  await order.save();

  res.status(200).json(new ApiResponse(200, { order }, 'Order cancelled'));
});
