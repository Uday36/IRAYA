import mongoose, { Document, Schema, Model } from 'mongoose';

type LogType =
  | 'stock_in'
  | 'stock_out'
  | 'adjustment'
  | 'reserved'
  | 'released'
  | 'cancelled'
  | 'returned';

export interface IInventoryLog {
  product: mongoose.Types.ObjectId;
  variantSku: string;
  type: LogType;
  quantity: number;
  reason?: string;
  reference?: string;
  performedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
}

export interface IInventoryLogDocument extends Omit<IInventoryLog, '_id'>, Document {}

const inventoryLogSchema = new Schema<IInventoryLogDocument>(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    variantSku: { type: String, required: true },
    type: {
      type: String,
      enum: [
        'stock_in',
        'stock_out',
        'adjustment',
        'reserved',
        'released',
        'cancelled',
        'returned',
      ],
      required: true,
    },
    quantity: { type: Number, required: true },
    reason: { type: String },
    reference: { type: String }, // e.g. orderId
    performedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

inventoryLogSchema.index({ product: 1 });
inventoryLogSchema.index({ variantSku: 1 });
inventoryLogSchema.index({ createdAt: -1 });

const InventoryLog: Model<IInventoryLogDocument> = mongoose.model<IInventoryLogDocument>(
  'InventoryLog',
  inventoryLogSchema
);
export default InventoryLog;
